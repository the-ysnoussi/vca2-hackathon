'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { RoleCard, roleVars } from '@/components/card/RoleCard';
import { ROLES, type Gender, type Role } from '@/components/flow/content';
import { saveProgress } from '@/components/flow/session';
import { setWorldScene } from '@/components/shell/World';
import { useEmployee } from './useEmployee';
import styles from './deck.module.css';

/** A hand of cards: a slight fan. [rotation°, drop px] */
const FAN: [number, number][] = [[-7, 26], [-3.5, 8], [0, 0], [3.5, 8], [7, 26]];

/** The picked card travels from its slot to the centre, then the role page opens. */
type Pick = { role: Role; from: string; phase: 'fly' };

export function Deck() {
  const router = useRouter();
  const session = useEmployee();
  const [dealt, setDealt] = useState(false);
  const [settled, setSettled] = useState(false);
  const [pick, setPick] = useState<Pick | null>(null);
  const [leaving, setLeaving] = useState(false);
  const slots = useRef<Map<string, HTMLButtonElement>>(new Map());
  const bigRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setTimeout(() => setDealt(true), 250);
    // once dealt, hovering must answer at once: drop the staggered delay
    const s = setTimeout(() => setSettled(true), 250 + ROLES.length * 120 + 750);
    return () => { clearTimeout(t); clearTimeout(s); };
  }, []);

  // Cards return to the deck when the page is hidden (Activity keeps pages alive across navigations).
  useLayoutEffect(
    () => () => {
      setPick(null);
      setLeaving(false);
    },
    [],
  );

  // FLIP: the picked card starts exactly where its slot is, then flies to the centre and flips.
  useLayoutEffect(() => {
    const big = bigRef.current;
    if (!big || pick?.phase !== 'fly') return;
    big.style.transition = 'none';
    big.style.transform = pick.from;
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => {
      big.style.transition = '';
      big.style.transform = 'none';
    }));
    // The landscape sinks while the card flies; once the card has landed, the page fades, then the quiz opens
    // on plain paper (nothing left to disappear there).
    setWorldScene('gone');
    const f = setTimeout(() => setLeaving(true), 900);
    const t = setTimeout(() => { saveProgress({ roleId: pick.role.id, bilanDone: false }); router.push('/quiz'); }, 1250);
    return () => { cancelAnimationFrame(raf); clearTimeout(f); clearTimeout(t); };
  }, [pick, router]);

  if (!session) return null;
  const gender = session.person.gender as Gender;

  function choose(role: Role, i: number) {
    if (pick) return;
    const slot = slots.current.get(role.id);
    if (!slot) return;
    const a = slot.getBoundingClientRect();
    const big = { w: Math.min(400, innerWidth - 48), h: 0 };
    big.h = big.w * 1.5;
    // centre of the focus layer (it is padded by 40px at the top)
    const cx = innerWidth / 2, cy = 40 + (innerHeight - 40) / 2;
    const from = `translate(${a.left + a.width / 2 - cx}px, ${a.top + a.height / 2 - cy}px) scale(${a.width / big.w}) rotate(${FAN[i][0]}deg)`;
    setPick({ role, from, phase: 'fly' });
  }

  return (
    <section className={`enter ${styles.wrap}`} data-chosen={!!pick} data-leaving={leaving || undefined}>
      <div className={styles.hero}>
        <h1 className="h-fell">Quel est ton métier ?</h1>
        <p className="lede">Choisis le rôle qui correspond à ton poste chez Halden &amp; Rocher.</p>
      </div>
      <div className={styles.deck} role="list">
        {ROLES.map((role, i) => (
          <button
            key={role.id}
            role="listitem"
            ref={(el) => { if (el) slots.current.set(role.id, el); }}
            className={`${styles.slot} ${dealt ? styles.in : ''}`}
            style={{ ...roleVars(role), '--r': `${FAN[i][0]}deg`, '--y': `${FAN[i][1]}px`, transitionDelay: dealt && !settled && !pick ? `${i * 120}ms` : '0ms',
              visibility: pick?.role.id === role.id ? 'hidden' : undefined } as CSSProperties}
            onClick={() => choose(role, i)}
            aria-label={`${role.name[gender]} : voir ce métier`}
          >
            <span className={styles.lift}>
              <RoleCard role={role} gender={gender} />
            </span>
          </button>
        ))}
      </div>

      {pick && (
        <div className={styles.focus} style={roleVars(pick.role)}>
          <div ref={bigRef} className={styles.big}>
            <RoleCard role={pick.role} gender={gender} className={styles.bigCard} />
          </div>
        </div>
      )}
    </section>
  );
}
