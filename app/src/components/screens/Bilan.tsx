'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useLayoutEffect, useState } from 'react';
import { fr, questionsFor, type Question } from '@/components/flow/content';
import { saveProgress } from '@/components/flow/session';
import { useEmployee } from './useEmployee';
import styles from './bilan.module.css';

type Answer = number | Set<number> | null;
type Verdict = { ok: boolean; title: string; text: string } | null;

const SCALE = ['1', '2', '3', '4', '5']; // a plain 1–5 rating, read left to right

export function Bilan() {
  const router = useRouter();
  const session = useEmployee({ needRole: true });
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<Answer>(null);
  const [verdict, setVerdict] = useState<Verdict>(null);
  const [finishing, setFinishing] = useState(false);

  // Start fresh each time the bilan is shown again (Activity keeps hidden pages alive).
  useLayoutEffect(() => () => { setIndex(0); setAnswer(null); setVerdict(null); setFinishing(false); }, []);

  const questions = session?.role ? questionsFor(session.role) : [];
  const q: Question | undefined = questions[index];
  const total = questions.length;
  const hasAnswer = answer instanceof Set ? answer.size > 0 : answer !== null;

  function next() {
    setVerdict(null);
    setAnswer(null);
    if (index + 1 < total) {
      setIndex(index + 1);
      return;
    }
    setFinishing(true);
    saveProgress({ bilanDone: true });
    setTimeout(() => router.push('/resultat'), 450);
  }

  function check() {
    if (!q) return;
    if (verdict) return next();
    if ((q.kind === 'situation' || q.kind === 'brief') && typeof answer === 'number') {
      const ok = answer === q.correct;
      const [title, text] = ok ? q.good : q.bad;
      setVerdict({ ok, title, text });
      return;
    }
    next();
  }

  function choose(i: number) {
    if (verdict || !q) return;
    if (q.kind === 'multi') {
      const s = new Set(answer instanceof Set ? answer : []);
      if (s.has(i)) s.delete(i);
      else s.add(i);
      setAnswer(s);
    } else setAnswer(i);
  }

  // Keyboard: 1–7 pick an answer (1–5 on the scale), Enter validates.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= 7) {
        const count = !q ? 0 : q.kind === 'scale' ? SCALE.length : 'options' in q ? q.options.length : 0;
        if (n <= count) choose(n - 1);
      }
      if (e.key === 'Enter' && (hasAnswer || verdict)) check();
      if (e.key === 'Escape') router.push('/cartes');
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  });

  if (!session || !q) return null;

  const progress = finishing ? 100 : (index / total) * 100;
  const isSel = (i: number) => (answer instanceof Set ? answer.has(i) : answer === i);
  const mark = (i: number) => {
    if (!verdict || !('correct' in q)) return isSel(i) ? styles.sel : '';
    if (i === q.correct) return styles.right;
    return isSel(i) ? styles.wrong : '';
  };

  return (
    <>
      <section className={styles.wrap}>
        <div className={styles.top}>
          <button className={styles.x} aria-label="Quitter le bilan" onClick={() => router.push('/cartes')} />
          <div className="bar" role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100}>
            <i style={{ width: `${progress}%` }} />
          </div>
          <div className={styles.count}>{index + 1} / {total}</div>
        </div>

        <div key={index} className={`${styles.q} enter`}>
          <div className="eyebrow">{q.eyebrow}</div>
          <h2>{fr(q.title)}</h2>
          {q.hint && <p className={styles.hint}>{fr(q.hint)}</p>}

          {q.kind === 'situation' && (
            <div className={styles.doc}>
              <span className={styles.ai}>Écrit par l’IA</span>
              <div className={styles.by}>
                <i>H</i>
                <div>{q.doc.from}<small>{q.doc.channel}</small></div>
              </div>
              <p>{fr(q.doc.text)}</p>
            </div>
          )}

          {(q.kind === 'choice' || q.kind === 'multi' || q.kind === 'situation') && (
            <div className={styles.opts} role={q.kind === 'multi' ? 'group' : 'radiogroup'}>
              {q.options.map((o, i) => (
                <button key={o} className={`${styles.opt} ${mark(i)}`} onClick={() => choose(i)}
                  role={q.kind === 'multi' ? 'checkbox' : 'radio'} aria-checked={isSel(i)}>
                  <span className={styles.k}>{i + 1}</span>
                  <span>{o}</span>
                </button>
              ))}
            </div>
          )}

          {q.kind === 'scale' && (
            <div className={styles.scale}>
              <div className={styles.seg} role="radiogroup" aria-label="De 1 (pas du tout) à 5 (tout à fait)">
                {SCALE.map((n, i) => (
                  <button key={n} role="radio" aria-checked={isSel(i)} aria-label={`${n} sur 5`}
                    className={`${styles.cell} ${isSel(i) ? styles.cellSel : ''} ${typeof answer === 'number' && i < answer ? styles.cellFill : ''}`}
                    onClick={() => choose(i)}>
                    {n}
                  </button>
                ))}
              </div>
              <div className={styles.ends}><small>Pas du tout</small><small>Tout à fait</small></div>
            </div>
          )}

          {q.kind === 'brief' && (
            <div className={styles.briefs} role="radiogroup">
              {q.options.map(([title, text], i) => (
                <button key={title} role="radio" aria-checked={isSel(i)} className={`${styles.brief} ${mark(i)}`} onClick={() => choose(i)}>
                  <b>{title}</b>{fr(text)}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* bottom bar (Duolingo): skip left, check right; it turns into the feedback */}
      <div className={`${styles.foot} ${verdict ? (verdict.ok ? styles.good : styles.bad) : ''}`}>
        <div className={styles.footIn}>
          {!verdict && <button className={`alt ${styles.skip}`} onClick={next}>Passer</button>}
          {verdict && (
            <div className={styles.fb} role="status">
              <b>{verdict.title}</b>
              <p>{fr(verdict.text)}</p>
            </div>
          )}
          <button className="cta" disabled={!hasAnswer && !verdict} onClick={check}>
            {verdict ? 'Continuer' : 'Valider'}
          </button>
        </div>
      </div>
    </>
  );
}
