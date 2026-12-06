'use client';
// The quiz before the analysis: five work situations from the firm, so the platform knows what the employee already
// masters and can write a training for them. The demo can skip it (« Passer le quiz »); the MVP sends the answers to
// the server, where the analysis reads them.
import { useRouter } from 'next/navigation';
import { useEffect, useLayoutEffect, useState } from 'react';
import { quizFor, type QuizItem } from '@/components/flow/assessment';
import { useEmployee } from './useEmployee';
import styles from './quiz.module.css';

type Pick = number | number[] | null;

/** The demo: the quiz of the role picked on the deck, answers not kept. */
export function Quiz() {
  const router = useRouter();
  const session = useEmployee({ needRole: true });
  if (!session?.role) return null;
  // the quiz fades out, then the analysis comes in (no hard cut)
  const finish = () => new Promise<void>((done) => setTimeout(() => { router.push('/analyse'); done(); }, 280));
  return <QuizView items={quizFor(session.role.id)} onFinish={finish} canSkip />;
}

/**
 * `onFinish` gets one answer per question (an option index, a list for « plusieurs réponses », null if skipped)
 * and returns an error message when they could not be saved.
 */
export function QuizView({ items: quiz, onFinish, canSkip = false }: {
  items: QuizItem[];
  onFinish: (answers: Pick[]) => void | Promise<string | void>;
  canSkip?: boolean;
}) {
  const [index, setIndex] = useState(0);
  const [pick, setPick] = useState<Pick>(null);
  const [answers, setAnswers] = useState<Pick[]>([]);
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Next keeps hidden pages alive: start the quiz over (and visible) each time it is shown again.
  useLayoutEffect(
    () => () => {
      setLeaving(false);
      setIndex(0);
      setPick(null);
      setAnswers([]);
    },
    [],
  );
  const item = quiz[index];
  const total = quiz.length;
  const hasPick = Array.isArray(pick) ? pick.length > 0 : pick !== null;

  function choose(i: number) {
    if (item.kind === 'multi') {
      const list = Array.isArray(pick) ? pick : [];
      setPick(list.includes(i) ? list.filter((x) => x !== i) : [...list, i]);
    } else setPick(i);
  }
  /** The quiz fades out once the answers are kept, then the analysis comes in (no hard cut). */
  async function leave(all: Pick[]) {
    if (leaving) return;
    setLeaving(true);
    setError(null);
    const failed = await onFinish(all);
    if (failed) {
      setLeaving(false);
      setError(failed);
    }
  }
  function next() {
    if (leaving) return;
    const all = [...answers.slice(0, index), pick];
    setAnswers(all);
    if (index + 1 >= total) return void leave(all); // the last pick stays, so a failed send can be retried
    setPick(null);
    setIndex(index + 1);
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
          {canSkip && (
            <button className="alt" onClick={() => void leave([])}>
              Passer le quiz →
            </button>
          )}
          <span className={styles.why} role={error ? 'alert' : undefined}>
            {error ?? 'Tes réponses disent à l’analyse ce que tu maîtrises déjà.'}
          </span>
          <button className="cta" disabled={!hasPick || leaving} onClick={next}>
            {index + 1 < total ? 'Valider' : leaving ? 'Envoi…' : 'Terminer'}
          </button>
        </div>
      </footer>
    </div>
  );
}
