'use client';
// The role page, between the deck and the evaluation: how the job looks today, what changed this year, and the
// profile Halden & Rocher expects. Then: « we will train you to get there; first, let's see where you stand ».
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { RESULT, fr, type Gender } from '@/components/flow/content';
import { JOB, MARKET, skillArt } from '@/components/flow/assessment';
import { useEmployee } from './useEmployee';
import styles from './metier.module.css';

/** true once the element has scrolled into view (and stays true). */
function useInView<T extends HTMLElement>(threshold = 0.3) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, seen] as const;
}

/** A number that counts to its value. */
function Count({ to }: { to: number }) {
  const [n, setN] = useState(to);
  const from = useRef(to);
  useEffect(() => {
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / 700);
      setN(Math.round(a + (to - a) * (1 - (1 - k) ** 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
      else from.current = to;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <>{n}</>;
}

export function Metier() {
  const router = useRouter();
  const session = useEmployee({ needRole: true });
  const [year, setYear] = useState<'before' | 'now'>('before');
  const [timeRef, timeSeen] = useInView<HTMLElement>(0.35);
  const [shiftRef, shiftSeen] = useInView<HTMLElement>(0.25);
  const [goalRef, goalSeen] = useInView<HTMLElement>(0.25);

  // The week moves from 2023 to 2026 by itself the first time the chart is seen.
  useEffect(() => {
    if (!timeSeen) return;
    const t = setTimeout(() => setYear('now'), 900);
    return () => clearTimeout(t);
  }, [timeSeen]);

  if (!session?.role) return null;
  const { role } = session;
  const gender = (session.person.gender ?? 'F') as Gender;
  const job = JOB[role.id]?.[gender] ?? role.name[gender];
  const max = 40;

  return (
    <div className={styles.wrap}>
      <header className={`enter ${styles.hero}`}>
        <div className="eyebrow">Ton métier aujourd’hui</div>
        <h1 className="h-fell">{job}</h1>
        <p className="lede">{fr(MARKET.lede)}</p>
      </header>

      {/* 1. the week, 2023 → 2026 */}
      <section ref={timeRef} className={styles.block} data-in={timeSeen || undefined}>
        <div className={styles.head}>
          <h2 className="sec">Où passe ta semaine</h2>
          <div className={styles.years} role="tablist" aria-label="Année">
            <button role="tab" aria-selected={year === 'before'} onClick={() => setYear('before')}>2023</button>
            <button role="tab" aria-selected={year === 'now'} onClick={() => setYear('now')}>2026</button>
            <i data-year={year} aria-hidden />
          </div>
        </div>
        <ul className={styles.time}>
          {MARKET.time.map((r, i) => {
            const v = year === 'now' ? r.now : r.before;
            const delta = r.now - r.before;
            return (
              <li key={r.label} style={{ animationDelay: `${i * 80}ms` }}>
                {/* eslint-disable-next-line @next/next/no-img-element -- painted object */}
                <img src={r.art} alt="" />
                <span className={styles.tLabel}>{fr(r.label)}</span>
                <span className={styles.tBar}>
                  <i style={{ width: `${(v / max) * 100}%` }} data-up={delta > 0 || undefined} />
                </span>
                <b className={styles.tVal}>
                  <Count to={v} /> %
                </b>
                <em className={styles.delta} data-show={year === 'now' || undefined} data-up={delta > 0 || undefined}>
                  {delta > 0 ? '+' : '−'}
                  {Math.abs(delta)} pts
                </em>
              </li>
            );
          })}
        </ul>
        <p className={styles.source}>{fr(MARKET.timeSource)}</p>
      </section>

      {/* 2. what changed this year */}
      <section ref={shiftRef} className={styles.block} data-in={shiftSeen || undefined}>
        <h2 className="sec">Ce qui a changé cette année</h2>
        <div className={styles.shifts}>
          {MARKET.shifts.map((s, i) => (
            <article key={s.title} style={{ animationDelay: `${i * 140}ms` }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- painted object */}
              <img src={s.art} alt="" />
              <h3>{fr(s.title)}</h3>
              <p>{fr(s.text)}</p>
            </article>
          ))}
        </div>
      </section>

      {/* 3. who you become */}
      <section ref={goalRef} className={styles.block} data-in={goalSeen || undefined}>
        <h2 className="sec">Ce que Halden &amp; Rocher attend de toi</h2>
        <div className={styles.target}>
          <ul className={styles.goals}>
            {role.goals.map((g) => (
              <li key={g}>{fr(g)}</li>
            ))}
          </ul>
          <div className={styles.profile}>
            <p className={styles.pTitle}>Le profil visé en 2026</p>
            {role.skills.map((s, i) => (
              <div key={s} className={styles.pRow} style={{ animationDelay: `${i * 90}ms` }}>
                {/* eslint-disable-next-line @next/next/no-img-element -- painted skill object */}
                <img src={skillArt(role, i)} alt="" />
                <span>
                  {s}
                  <span className={styles.pBar}>
                    <i style={{ width: goalSeen ? `${RESULT.scores[i]?.target ?? 80}%` : 0 }} />
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.close}>
        <p>
          On va te former pour que tu deviennes ce profil.
          <br />
          D’abord, mesurons où tu en es.
        </p>
        <div className={styles.actions}>
          <button className="cta" onClick={() => router.push('/bilan')}>
            Commencer l’évaluation <small>· 6 questions</small> →
          </button>
          <button className="alt" onClick={() => router.push('/cartes')}>
            Ce n’est pas mon métier
          </button>
        </div>
      </section>
    </div>
  );
}
