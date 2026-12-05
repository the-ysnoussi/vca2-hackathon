'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { RoleCard, roleVars } from '@/components/card/RoleCard';
import { LEVELS, ROLES, fr, type Gender, type Role } from '@/components/flow/content';
import { saveProgress } from '@/components/flow/session';
import { useEmployee } from './useEmployee';
import styles from './deck.module.css';

/** A hand of cards: a slight fan. [rotation°, drop px] */
const FAN: [number, number][] = [[-7, 26], [-3.5, 8], [0, 0], [3.5, 8], [7, 26]];

/** fly: travels from its slot to the centre · open: flipped · close: flips back and returns. */
type Pick = { role: Role; from: string; phase: 'fly' | 'open' | 'close' };

export function Deck() {
  const router = useRouter();
  const session = useEmployee();
  const [dealt, setDealt] = useState(false);
  const [pick, setPick] = useState<Pick | null>(null);
  const slots = useRef<Map<string, HTMLButtonElement>>(new Map());
  const bigRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setTimeout(() => setDealt(true), 250);
    return () => clearTimeout(t);
  }, []);

  // Cards return to the deck when the page is hidden (Activity keeps pages alive across navigations).
  useLayoutEffect(() => () => setPick(null), []);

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
    const t = setTimeout(() => setPick((p) => (p ? { ...p, phase: 'open' } : p)), 620);
    return () => { cancelAnimationFrame(raf); clearTimeout(t); };
  }, [pick]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && putBack();
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  });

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

  function putBack() {
    if (pick?.phase !== 'open') return;
    setPick({ ...pick, phase: 'close' });
    setTimeout(() => {
      if (bigRef.current) bigRef.current.style.transform = pick.from;
      setTimeout(() => setPick(null), 600);
    }, 700);
  }

  function start(role: Role) {
    saveProgress({ roleId: role.id, bilanDone: false });
    router.push('/bilan');
  }

  return (
    <section className={`enter ${styles.wrap}`} data-chosen={!!pick && pick.phase !== 'close'}>
      <div className={styles.hero}>
        <h1 className="h-fell">Choisis ta carte</h1>
        <p className="lede">Ton métier évolue. Ta carte aussi.</p>
      </div>
      <div className={styles.deck} role="list">
        {ROLES.map((role, i) => (
          <button
            key={role.id}
            role="listitem"
            ref={(el) => { if (el) slots.current.set(role.id, el); }}
            className={`${styles.slot} ${dealt ? styles.in : ''}`}
            style={{ ...roleVars(role), '--r': `${FAN[i][0]}deg`, '--y': `${FAN[i][1]}px`, transitionDelay: dealt && !pick ? `${i * 120}ms` : '0ms',
              visibility: pick?.role.id === role.id ? 'hidden' : undefined } as CSSProperties}
            onClick={() => choose(role, i)}
            aria-label={`${role.name[gender]} : voir la carte`}
          >
            <RoleCard role={role} gender={gender} />
          </button>
        ))}
      </div>

      {pick && (
        <div className={styles.focus} style={roleVars(pick.role)}>
          <div ref={bigRef} className={styles.big}>
            <RoleCard
              role={pick.role}
              gender={gender}
              flipped={pick.phase === 'open'}
              className={styles.bigCard}
              back={<Back role={pick.role} gender={gender} onStart={() => start(pick.role)} onBack={putBack} />}
            />
          </div>
        </div>
      )}
    </section>
  );
}

function Back({ role, gender, onStart, onBack }: { role: Role; gender: Gender; onStart: () => void; onBack: () => void }) {
  return (
    <div className={styles.back}>
      <div className={styles.t}>{role.name[gender]}</div>
      <div className={`lvl ${styles.lvl}`}>Niveau I · {LEVELS[gender][0]}</div>
      <h3 className="sec">Ce que Halden &amp; Rocher attend de toi</h3>
      <ul>
        {role.goals.map((g) => <li key={g}>{fr(g)}</li>)}
      </ul>
      <h3 className="sec">Tes compétences à débloquer</h3>
      <div className={styles.skills}>
        {role.skills.map((s) => <div key={s} className={styles.skill}><b />{s}</div>)}
      </div>
      <button className={`cta ${styles.go}`} onClick={onStart}>Faire mon bilan <small>· 1 min</small> →</button>
      <button className="alt" onClick={onBack}>Changer de carte</button>
    </div>
  );
}
