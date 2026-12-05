'use client';
// The role page, between the deck and the evaluation. Three things an employee already knows how to read:
// 1. their week, as a calendar, 2023 → 2026 (the blocks re-plan themselves);
// 2. what changed, as a dated timeline that draws itself;
// 3. the 2026 job description, issued and signed by HR, with the level required per skill.
// Then: « we will train you to get there; first, let's see where you stand ».
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { RESULT, fr, type Gender } from '@/components/flow/content';
import { DAYS, HOURS, JOB, LEVELS, MARKET, levelOf, skillArt } from '@/components/flow/assessment';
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

const HOUR = 46; // px per hour in the calendar
const sum = (a: number[]) => a.reduce((s, v) => s + v, 0);

export function Metier() {
  const router = useRouter();
  const session = useEmployee({ needRole: true });
  const [year, setYear] = useState<'before' | 'now'>('before');
  const [focus, setFocus] = useState<string | null>(null);
  const [weekRef, weekSeen] = useInView<HTMLElement>(0.3);
  const [lineRef, lineSeen] = useInView<HTMLElement>(0.3);
  const [sheetRef, sheetSeen] = useInView<HTMLElement>(0.25);

  // The week re-plans itself from 2023 to 2026 the first time the calendar is seen.
  useEffect(() => {
    if (!weekSeen) return;
    const t = setTimeout(() => setYear('now'), 1400);
    return () => clearTimeout(t);
  }, [weekSeen]);

  if (!session?.role) return null;
  const { role } = session;
  const gender = (session.person.gender ?? 'F') as Gender;
  const job = JOB[role.id]?.[gender] ?? role.name[gender];

  return (
    <div className={styles.wrap}>
      <header className={`enter ${styles.hero}`}>
        <div className="eyebrow">Ton métier aujourd’hui</div>
        <h1 className="h-fell">{job}</h1>
        <p className="lede">{fr(MARKET.lede)}</p>
      </header>

      {/* 1. the week, as a calendar */}
      <section ref={weekRef} className={styles.block} data-in={weekSeen || undefined}>
        <div className={styles.head}>
          <h2 className="sec">Ta semaine type</h2>
          <div className={styles.years} role="tablist" aria-label="Année">
            <button role="tab" aria-selected={year === 'before'} onClick={() => setYear('before')}>2023</button>
            <button role="tab" aria-selected={year === 'now'} onClick={() => setYear('now')}>2026</button>
            <i data-year={year} aria-hidden />
          </div>
        </div>
        <p className={styles.caption} key={year}>{fr(MARKET.caption[year])}</p>

        <div className={styles.week}>
          <div className={styles.cal} data-focus={focus || undefined}>
            <div className={styles.gutter} aria-hidden>
              {HOURS.map((h) => (
                <span key={h}>{h} h</span>
              ))}
            </div>
            {DAYS.map((d, di) => (
              <div key={d} className={styles.day}>
                <b>{d}</b>
                <div className={styles.col}>
                  {MARKET.week.map((a) => {
                    const h = a[year][di];
                    return (
                      <div key={a.id} className={styles.ev} data-empty={h === 0 || undefined}
                        data-dim={(focus && focus !== a.id) || undefined}
                        onMouseEnter={() => setFocus(a.id)} onMouseLeave={() => setFocus(null)}
                        style={{ '--bar': a.bar, '--fill': a.fill, height: h ? h * HOUR - 4 : 0, marginBottom: h ? 4 : 0,
                          transitionDelay: `${di * 70}ms` } as CSSProperties}>
                        {/* eslint-disable-next-line @next/next/no-img-element -- painted object */}
                        <img src={a.art} alt="" />
                        <span>{a.short}</span>
                        <small>{h} h</small>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <ul className={styles.legend}>
            {MARKET.week.map((a) => {
              const was = sum(a.before);
              const is = sum(a.now);
              const v = year === 'now' ? is : was;
              return (
                <li key={a.id} data-on={focus === a.id || undefined} data-dim={(focus && focus !== a.id) || undefined}
                  onMouseEnter={() => setFocus(a.id)} onMouseLeave={() => setFocus(null)}
                  style={{ '--bar': a.bar } as CSSProperties}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- painted object */}
                  <img src={a.art} alt="" />
                  <span className={styles.lName}>{fr(a.label)}</span>
                  <b className={styles.lVal}>
                    <Count to={v} />
                    <small> h</small>
                  </b>
                  <em data-show={year === 'now' || undefined} data-up={is > was || undefined}>
                    {is > was ? '+' : '−'}
                    {Math.abs(is - was)} h
                  </em>
                </li>
              );
            })}
          </ul>
        </div>
        <p className={styles.source}>{fr(MARKET.timeSource)}</p>
      </section>

      {/* 2. what changed, as a timeline */}
      <section ref={lineRef} className={styles.block} data-in={lineSeen || undefined}>
        <h2 className="sec">Ce qui a changé</h2>
        <ol className={styles.line}>
          {MARKET.shifts.map((s, i) => (
            <li key={s.when} style={{ '--i': i } as CSSProperties}>
              {/* eslint-disable-next-line @next/next/no-img-element -- painted object */}
              <img src={s.art} alt="" />
              <span className={styles.dot} aria-hidden />
              <time>{s.when}</time>
              <h3>{fr(s.title)}</h3>
              <p>{fr(s.text)}</p>
            </li>
          ))}
          <li className={styles.today} style={{ '--i': 3 } as CSSProperties}>
            <span className={styles.dot} aria-hidden />
            <time>Aujourd’hui</time>
            <h3>Toi</h3>
            <p>Voici ce que le cabinet attend désormais de ton poste.</p>
          </li>
        </ol>
      </section>

      {/* 3. the 2026 job description, signed by HR */}
      <section ref={sheetRef} className={styles.block} data-in={sheetSeen || undefined}>
        <article className={styles.sheet}>
          <header>
            <span className={styles.seal}>H</span>
            <span>
              <small>Halden &amp; Rocher Conseil · Fiche de poste</small>
              <b>{job}</b>
            </span>
            <span className={styles.version}>Version 2026</span>
          </header>

          <div className={styles.sheetBody}>
            <div>
              <h4>Tes missions</h4>
              <ol className={styles.missions}>
                {role.goals.map((g, i) => (
                  <li key={g}>
                    <span>{String(i + 1).padStart(2, '0')}</span>
                    {fr(g)}
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <h4>Compétences attendues</h4>
              <ul className={styles.req}>
                {role.skills.map((s, i) => {
                  const lv = levelOf(RESULT.scores[i]?.target ?? 80);
                  return (
                    <li key={s} style={{ '--i': i } as CSSProperties}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- painted skill object */}
                      <img src={skillArt(role, i)} alt="" />
                      <span className={styles.rName}>{s}</span>
                      <span className={styles.pips} aria-label={`Niveau ${LEVELS[lv - 1]}`}>
                        {LEVELS.map((_, k) => (
                          <i key={k} data-on={k < lv || undefined} style={{ '--k': k } as CSSProperties} />
                        ))}
                      </span>
                      <span className={styles.lvl}>{LEVELS[lv - 1]}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <footer>
            <span>
              <small>Validée par</small>
              <b className={styles.sign}>Claire Vasseur</b>
              <small>Directrice des ressources humaines</small>
            </span>
            <span className={styles.stamp} aria-hidden>
              Validée
              <br />
              <small>janv. 2026</small>
            </span>
          </footer>
        </article>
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
