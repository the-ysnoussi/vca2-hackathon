'use client';
// The quiz before the analysis: five work situations from the firm, so the platform knows what the employee already
// masters and can write a training for them. In the demo it is skipped with « Passer le quiz »; it is there to show it.
import { useRouter } from 'next/navigation';
import { useEffect, useLayoutEffect, useState } from 'react';
import { quizFor } from '@/components/flow/assessment';
import { useEmployee } from './useEmployee';
import styles from './quiz.module.css';

type Pick = number | number[] | null;

export function Quiz() {
  const router = useRouter();
  const session = useEmployee({ needRole: true });
  const [index, setIndex] = useState(0);
  const [pick, setPick] = useState<Pick>(null);
  const [leaving, setLeaving] = useState(false);
  // Next keeps hidden pages alive: start the quiz over (and visible) each time it is shown again.
  useLayoutEffect(
    () => () => {
      setLeaving(false);
      setIndex(0);
      setPick(null);
    },
    [],
  );
  const quiz = quizFor(session?.role?.id);
  const item = quiz[index];
  const total = quiz.length;
  const hasPick = Array.isArray(pick) ? pick.length > 0 : pick !== null;

  function choose(i: number) {
    if (item.kind === 'multi') {
      const list = Array.isArray(pick) ? pick : [];
      setPick(list.includes(i) ? list.filter((x) => x !== i) : [...list, i]);
    } else setPick(i);
  }
  /** The quiz fades out, then the analysis comes in (no hard cut). */
  function leave() {
    if (leaving) return;
    setLeaving(true);
    setTimeout(() => router.push('/analyse'), 280);
  }
  function next() {
    setPick(null);
    if (index + 1 < total) setIndex(index + 1);
    else leave();
  }

  // 1–9 choose, Enter validates
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= item.options.length) choose(n - 1);
      if (e.key === 'Enter' && hasPick) next();
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  });

  if (!session?.role) return null;
  const on = (i: number) => (Array.isArray(pick) ? pick.includes(i) : pick === i);

  return (
    <div className={styles.page} data-leaving={leaving || undefined}>
      <ol className={styles.steps} aria-label={`Question ${index + 1} sur ${total}`}>
        {quiz.map((_, i) => (
          <li key={i} data-state={i < index ? 'done' : i === index ? 'now' : undefined} />
        ))}
      </ol>

      <section key={index} className={styles.q} aria-live="polite">
        <p className={styles.kicker}>
          Question {index + 1} sur {total} · {item.skill}
        </p>
        <h1>{item.title}</h1>
        <p className={styles.hint}>{item.hint}</p>

        {item.kind === 'compare' ? (
          <div className={styles.compare} style={{ gridTemplateColumns: `repeat(${item.options.length}, 1fr)` }} role="radiogroup">
            {item.options.map((o, i) => (
              <button key={o.label} className={styles.version} role="radio" aria-checked={on(i)} onClick={() => choose(i)}>
                <span className={styles.vLabel}>
                  <span className={styles.key}>{i + 1}</span>
                  {o.label}
                </span>
                <span className={styles.vText}>{o.text}</span>
                {o.result && (
                  <span className={styles.vResult}>
                    <small>L’assistant renvoie</small>
                    {o.result}
                  </span>
                )}
              </button>
            ))}
          </div>
        ) : (
          <div className={styles.opts} role={item.kind === 'multi' ? 'group' : 'radiogroup'}>
            {item.options.map((o, i) => (
              <button key={o} className={styles.opt} role={item.kind === 'multi' ? 'checkbox' : 'radio'} aria-checked={on(i)}
                onClick={() => choose(i)}>
                <span className={styles.key}>{i + 1}</span>
                {o}
              </button>
            ))}
          </div>
        )}
      </section>

      <footer className={styles.foot} data-leaving={leaving || undefined}>
        <div className={styles.footIn}>
          <button className="alt" onClick={leave}>
            Passer le quiz →
          </button>
          <span className={styles.why}>Tes réponses disent à l’analyse ce que tu maîtrises déjà.</span>
          <button className="cta" disabled={!hasPick || leaving} onClick={next}>
            {index + 1 < total ? 'Valider' : 'Terminer'}
          </button>
        </div>
      </footer>
    </div>
  );
}
