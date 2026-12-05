'use client';
// The evaluation (« bilan »): six work situations from Halden & Rocher, calibrated to the role. On the right, the
// employee watches their skill profile being drawn: each answer moves the bar of the skill it measures.
// Corporate tone: no right/wrong verdicts during the test; « Je ne sais pas » is always better than a guess.
import { useRouter } from 'next/navigation';
import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { RESULT, fr, type Gender } from '@/components/flow/content';
import { JOB, TOOL_BONUS, WEIGHT, baseline, itemsFor, skillArt, type Item } from '@/components/flow/assessment';
import { saveProgress } from '@/components/flow/session';
import { useEmployee } from './useEmployee';
import styles from './bilan.module.css';

type Pick = number | number[] | null;
type Outcome = 'right' | 'partial' | 'wrong' | 'unknown';

/** Points an answer adds to the skill it measures. */
function gainOf(item: Item, pick: Pick): number {
  if (item.skill === null) return 0;
  const w = WEIGHT[item.skill] ?? 25;
  return { right: w, partial: Math.round(w * 0.45), wrong: 4, unknown: 0 }[outcomeOf(item, pick)];
}

function outcomeOf(item: Item, pick: Pick): Outcome {
  if (pick === null) return 'unknown';
  if (item.kind === 'flag') {
    const set = new Set(pick as number[]);
    const hits = item.correct.filter((c) => set.has(c)).length;
    const false_ = [...set].filter((c) => !item.correct.includes(c)).length;
    if (hits === item.correct.length && false_ === 0) return 'right';
    return hits > 0 ? 'partial' : 'wrong';
  }
  if ((item.kind === 'choice' || item.kind === 'compare') && item.correct !== undefined) return pick === item.correct ? 'right' : 'wrong';
  return 'right';
}

export function Bilan() {
  const router = useRouter();
  const session = useEmployee({ needRole: true });
  const [index, setIndex] = useState(0);
  const [pick, setPick] = useState<Pick>(null);
  const [experience, setExperience] = useState<number | null>(null);
  const [gains, setGains] = useState<number[]>([0, 0, 0, 0]);
  const [pulse, setPulse] = useState<number | null>(null);
  const [finishing, setFinishing] = useState(false);

  // Start fresh each time the evaluation is shown again (Activity keeps hidden pages alive).
  useLayoutEffect(
    () => () => {
      setIndex(0);
      setPick(null);
      setExperience(null);
      setGains([0, 0, 0, 0]);
      setFinishing(false);
    },
    [],
  );

  const role = session?.role ?? null;
  const gender = (session?.person.gender ?? 'F') as Gender;
  const items = useMemo(() => (role ? itemsFor(role, gender) : []), [role, gender]);
  const item: Item | undefined = items[index];
  const total = items.length;
  const scores = gains.map((g, i) => Math.min(96, baseline(experience, i) + g));
  const hasPick = Array.isArray(pick) ? pick.length > 0 : pick !== null;

  function advance(answer: Pick) {
    if (!item) return;
    if (index === 0 && typeof answer === 'number') setExperience(answer);
    // what this answer adds, per skill
    const add = [0, 0, 0, 0];
    if (item.kind === 'multi' && Array.isArray(answer)) for (const o of answer) { const [k, pts] = TOOL_BONUS[o] ?? [0, 0]; add[k] += pts; }
    if (item.skill !== null) add[item.skill] += gainOf(item, answer);
    const nextGains = gains.map((v, i) => v + add[i]);
    setGains(nextGains);
    if (item.skill !== null) {
      setPulse(item.skill);
      setTimeout(() => setPulse(null), 900);
    }
    setPick(null);
    if (index + 1 < total) {
      setIndex(index + 1);
      return;
    }
    // the last answer is in: freeze the profile and compute it
    const exp = index === 0 && typeof answer === 'number' ? answer : experience;
    saveProgress({ bilanDone: true, scores: nextGains.map((g, i) => Math.min(96, baseline(exp, i) + g)) });
    setFinishing(true);
    setTimeout(() => router.push('/resultat'), 1600);
  }

  function choose(i: number) {
    if (!item) return;
    if (item.kind === 'multi' || item.kind === 'flag') {
      const list = Array.isArray(pick) ? pick : [];
      setPick(list.includes(i) ? list.filter((x) => x !== i) : [...list, i]);
    } else setPick(i);
  }

  // Keys: 1–9 choose, Enter validates, Escape leaves.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!item || finishing) return;
      const n = Number(e.key);
      const count = item.kind === 'flag' ? item.doc.sentences.length : item.options.length;
      if (n >= 1 && n <= count) choose(n - 1);
      if (e.key === 'Enter' && hasPick) advance(pick);
      if (e.key === 'Escape') router.push('/cartes');
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  });

  if (!session || !role || !item) return null;
  const job = JOB[role.id]?.[gender] ?? role.name[gender];

  return (
    <div className={styles.page}>
      <header className={styles.bar}>
        <button className={styles.close} onClick={() => router.push('/cartes')} aria-label="Quitter l’évaluation">
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden>
            <path d="M3 3l10 10M13 3 3 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
        <div className={styles.what}>
          <b>Évaluation</b> · {job}
        </div>
        <ol className={styles.steps} aria-label={`Question ${index + 1} sur ${total}`}>
          {items.map((_, i) => (
            <li key={i} data-state={i < index || finishing ? 'done' : i === index ? 'now' : undefined} />
          ))}
        </ol>
        <span className={styles.time}>{Math.max(1, total - index)} min environ</span>
      </header>

      <div className={styles.body}>
        <section key={index} className={styles.q} aria-live="polite">
          <p className={styles.kicker}>
            Question {index + 1} sur {total} · {item.skill === null ? 'Ton contexte' : role.skills[item.skill]}
          </p>
          <h1>{fr(item.title)}</h1>
          <p className={styles.hint}>{fr(item.hint)}</p>

          {(item.kind === 'choice' || item.kind === 'multi') && (
            <div className={styles.opts} role={item.kind === 'multi' ? 'group' : 'radiogroup'}>
              {item.options.map((o, i) => {
                const on = Array.isArray(pick) ? pick.includes(i) : pick === i;
                return (
                  <button key={o} className={styles.opt} data-on={on || undefined} data-multi={item.kind === 'multi' || undefined}
                    role={item.kind === 'multi' ? 'checkbox' : 'radio'} aria-checked={on} onClick={() => choose(i)}>
                    <span className={styles.key}>{i + 1}</span>
                    <span>{fr(o)}</span>
                  </button>
                );
              })}
            </div>
          )}

          {item.kind === 'flag' && (
            <article className={styles.doc}>
              <header>
                <span className={styles.seal}>H</span>
                <span>
                  <b>Halden &amp; Rocher Conseil</b>
                  <small>{item.doc.channel}</small>
                </span>
              </header>
              <p>
                {item.doc.sentences.map((s, i) => {
                  const on = Array.isArray(pick) && pick.includes(i);
                  return (
                    <span key={i}>
                      <button className={styles.sentence} data-on={on || undefined} aria-pressed={on} onClick={() => choose(i)}>
                        {fr(s)}
                        {on && <em>À corriger</em>}
                      </button>{' '}
                    </span>
                  );
                })}
              </p>
            </article>
          )}

          {item.kind === 'compare' && (
            <div className={styles.compare} data-count={item.options.length} role="radiogroup">
              {item.options.map((o, i) => (
                <button key={o.label} className={styles.version} data-on={pick === i || undefined} role="radio" aria-checked={pick === i}
                  onClick={() => choose(i)}>
                  <span className={styles.vLabel}>
                    <span className={styles.key}>{i + 1}</span>
                    {o.label}
                    {pick === i && <em>Mon choix</em>}
                  </span>
                  <span className={styles.vText}>{fr(o.text)}</span>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* the profile, drawn live */}
        <aside className={styles.rail} aria-label="Ton profil">
          <h2>Ton profil se dessine</h2>
          <p>Chaque réponse précise une compétence.</p>
          <ul>
            {role.skills.map((s, i) => (
              <li key={s} data-pulse={pulse === i || undefined} data-measured={item.skill === i || undefined}>
                {/* eslint-disable-next-line @next/next/no-img-element -- painted skill object */}
                <img src={skillArt(role, i)} alt="" />
                <span className={styles.rName}>
                  {s}
                  <span className={styles.rBar}>
                    <i style={{ width: `${experience === null ? 0 : scores[i]}%` }} />
                    <u style={{ left: `${RESULT.scores[i]?.target ?? 80}%` }} title="Niveau attendu en 2026" />
                  </span>
                </span>
              </li>
            ))}
          </ul>
          <small className={styles.legend}>
            <u /> niveau attendu pour ton rôle en 2026
          </small>
        </aside>
      </div>

      <footer className={styles.foot}>
        <div className={styles.footIn}>
          <button className={`alt ${styles.skip}`} onClick={() => advance(null)} disabled={finishing}>
            Je ne sais pas
          </button>
          <span className={styles.rule}>Mieux vaut passer que deviner : ton profil reste juste.</span>
          <button className="cta" disabled={!hasPick || finishing} onClick={() => advance(pick)}>
            {index + 1 < total ? 'Valider' : 'Terminer'}
          </button>
        </div>
      </footer>

      {finishing && (
        <div className={styles.computing} role="status">
          {/* eslint-disable-next-line @next/next/no-img-element -- painted hourglass */}
          <img src="/icons/loading.webp" alt="" />
          <p>On compare ton profil au niveau attendu pour ton rôle…</p>
        </div>
      )}
    </div>
  );
}
