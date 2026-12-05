'use client';

import { useEffect, useRef, useState } from 'react';
import { RoleCard } from '@/components/card/RoleCard';
import { LEVELS, MODULES, NEW_THIS_MONTH, QUESTS, RESULT, ROMAN, fr, type Gender } from '@/components/flow/content';
import { useEmployee } from './useEmployee';
import styles from './path.module.css';

/** The training menu: your card and progress, the winding path of modules, this week's goals. */
export function Path() {
  const session = useEmployee({ needRole: true });
  if (!session?.role) return null;
  const { role } = session;
  const gender = session.person.gender as Gender;
  const done = MODULES.filter((m) => m.state === 'done').length;

  return (
    <section className="enter">
      <div className={styles.wrap}>
        <aside className={styles.side}>
          <div className="panel">
            <div className={styles.mini}><RoleCard role={role} gender={gender} level={RESULT.level} lit={1} /></div>
            <div className={styles.pname}>{role.name[gender]}</div>
            <div className={`lvl ${styles.plvl}`}>Niveau {ROMAN[RESULT.level - 1]} · {LEVELS[gender][RESULT.level - 1]}</div>
            <div className={styles.xp}><span>Vers le niveau {ROMAN[RESULT.level]}</span><b>320 / 500</b></div>
            <div className="bar"><i style={{ width: '64%' }} /></div>
            <div className={styles.streak}>
              <div className={styles.days} aria-hidden>{[1, 1, 1, 0, 0].map((on, i) => <i key={i} className={on ? styles.dayOn : ''} />)}</div>
              <span><b>3 jours</b> d’affilée</span>
            </div>
          </div>
          <div className="panel">
            <div className="sec">Tes compétences</div>
            {role.skills.map((s, i) => (
              <div key={s} className={styles.sk}>
                <span>{s}</span>
                <span className={styles.pips} aria-label={`${RESULT.pips[i]} sur 5`}>
                  {[0, 1, 2, 3, 4].map((j) => <i key={j} className={j < RESULT.pips[i] ? styles.pipOn : ''} />)}
                </span>
              </div>
            ))}
          </div>
        </aside>

        <div className={styles.main}>
          <div className="eyebrow">Mon parcours</div>
          <h1 className={`h-fell ${styles.title}`}>Ton chemin, construit pour toi</h1>
          <p className="lede">À partir de ton bilan et des objectifs de Halden &amp; Rocher pour 2026.</p>
          <div className={styles.overall}>
            <div className="bar"><i style={{ width: `${(done / MODULES.length) * 100}%` }} /></div>
            <span>{done} module sur {MODULES.length}</span>
          </div>
          <Road />
        </div>

        <aside className={styles.side}>
          <div className={`panel ${styles.new}`}>
            <span className={styles.tag}>Nouveau ce mois-ci</span>
            <b>{NEW_THIS_MONTH.title}</b>
            <p>{fr(NEW_THIS_MONTH.text)}</p>
            <button className={styles.link}>Ajouter à mon parcours →</button>
          </div>
          <div className="panel">
            <div className="sec">Cette semaine</div>
            {QUESTS.map((q) => (
              <div key={q.label} className={styles.quest}>
                <div><span>{q.label}</span><em>{q.done} / {q.total}</em></div>
                <div className="bar thin"><i style={{ width: `${(q.done / q.total) * 100}%` }} /></div>
              </div>
            ))}
          </div>
        </aside>
      </div>
      <div className={styles.horizon} aria-hidden />
    </section>
  );
}

/** Duolingo/Brilliant pattern: a winding trail, one highlighted step with « Commencer » under it. */
function Road() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(560);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const phone = width < 500;
  const cx = phone ? 42 : Math.min(width * 0.3, 190);
  const xs = phone ? [0, 24, 0, -14, 0, 24] : [0, 70, -10, -80, 0, 70];
  const step = 120, top = 55, gap = 190;
  const pts: [number, number][] = [];
  for (let i = 0, y = top; i < MODULES.length; i++) {
    pts.push([cx + xs[i % xs.length], y]);
    y += step + (MODULES[i].state === 'now' ? gap : 0);
  }
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], my = (y0 + y1) / 2;
    d += ` C${x0},${my} ${x1},${my} ${x1},${y1}`;
  }

  return (
    <div ref={ref} className={styles.road} style={{ height: pts[pts.length - 1][1] + 60 }}>
      <svg aria-hidden>
        <path d={d} fill="none" stroke="var(--sand)" strokeWidth={16} strokeLinecap="round" />
        <path d={d} fill="none" stroke="#fff" strokeWidth={1.5} strokeDasharray="2 9" strokeLinecap="round" />
      </svg>
      {MODULES.map((m, i) => {
        const [x, py] = pts[i];
        const off = m.state === 'now' ? 54 : 44;
        const popLeft = Math.max(0, x - 60);
        return (
          <div key={m.title}>
            <button className={`${styles.node} ${styles[m.state]}`} style={{ left: x, top: py }} aria-label={`${m.type} : ${m.title}`} disabled={m.state === 'lock'}>
              <span className={styles.d} />
              <span className={styles.n}>{m.state === 'done' ? '✓' : ROMAN[i]}</span>
            </button>
            <div className={`${styles.lab} ${m.state === 'lock' ? styles.labLock : ''}`} style={{ left: x + off, top: py, width: Math.min(250, width - x - off) }}>
              <div className={styles.ty}>{m.type}{m.state === 'done' ? ' · fait' : m.state === 'now' ? ' · à toi' : ''}</div>
              <b>{fr(m.title)}</b>
              <small>{m.minutes} min</small>
            </div>
            {m.state === 'now' && (
              <div className={styles.pop} style={{ left: popLeft, top: py + 60, width: Math.min(320, width - popLeft) }}>
                <p>{fr(m.pitch ?? '')}</p>
                <button className="cta">Commencer →</button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
