'use client';

import { useEffect, useState, useTransition } from 'react';
import { signIn } from '@/lib/auth/actions';
import { LEVELS, RESULT, type Gender } from '@/components/flow/content';
import { JOB, skillArt } from '@/components/flow/assessment';
import { useEmployee } from './useEmployee';
import styles from './result.module.css';

export function Result() {
  const session = useEmployee({ needRole: true });
  // The reveal: bars fill, then the card goes up a level and lights its strongest skill.
  const [revealed, setRevealed] = useState(false);
  const [pending, startTransition] = useTransition();
  useEffect(() => {
    const t = setTimeout(() => setRevealed(true), 700);
    return () => { clearTimeout(t); setRevealed(false); };
  }, []);

  if (!session?.role) return null;
  const { role } = session;
  const gender = session.person.gender as Gender;
  const level = revealed ? RESULT.level : 1;
  // the evaluation's measures (fallback: the demo profile); strength = best score, focus = biggest gap to the target
  const you = session.scores ?? RESULT.scores.map((x) => x.you);
  const target = RESULT.scores.map((x) => x.target);
  const strength = you.indexOf(Math.max(...you));
  const gaps = you.map((v, i) => target[i] - v);
  const focus = gaps.indexOf(Math.max(...gaps));

  return (
    <section className={`enter ${styles.wrap}`}>
      <div>
        <div className="eyebrow">Ton bilan est prêt</div>
        <h1 className={`h-fell ${styles.title}`}>{JOB[role.id]?.[gender] ?? role.name[gender]}</h1>
        <div className={`lvl ${styles.lvl}`}>Niveau {['I', 'II', 'III', 'IV', 'V'][level - 1]} · {LEVELS[gender][level - 1]}</div>
        <div className={styles.legend}>
          <span className={styles.you}>Toi aujourd’hui</span>
          <span className={styles.target}>Ce que ton rôle demande en 2026</span>
        </div>
        <div className={styles.meters}>
          {role.skills.map((skill, i) => {
            const s = { you: you[i], target: target[i] };
            return (
              <div key={skill} className={styles.meter}>
                <span className={styles.skill}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- painted skill object */}
                  <img src={skillArt(role, i)} alt="" />
                  {skill}
                </span>
                <div className={styles.track} aria-label={`${skill} : ${s.you} % sur ${s.target} % attendus`}>
                  <i style={{ width: revealed ? `${s.you}%` : 0 }} />
                  <u style={{ left: `${s.target}%`, opacity: revealed ? 1 : 0 }} />
                </div>
                <em>{s.you} %</em>
              </div>
            );
          })}
        </div>
        <p className={styles.insight}>
          Ton point fort, c’est ton <b>{role.skills[strength].toLowerCase()}</b>. Ce qui te fera progresser le plus vite&#8239;:{' '}
          <b>{role.skills[focus].toLowerCase()}</b>.
        </p>
        {/* Into the platform: the engine opens the real session and lands on the employee's space. */}
        <button className="cta" disabled={pending} onClick={() => startTransition(() => signIn(session.person.userId))}>
          {pending ? 'Ouverture de ton espace…' : 'Entrer dans mon espace →'}
        </button>
      </div>
    </section>
  );
}
