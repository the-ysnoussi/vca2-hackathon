'use client';
// The employee's skill map after the analysis, laid out like roadmap.sh: a spine, the skills branching left and right
// on dotted lines. Green = already mastered (the analysis recognised it), grey = to learn, a red « NEW » = added to the
// job recently. The first training the analysis picked lights up last.
import { useRouter } from 'next/navigation';
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { type Gender } from '@/components/flow/content';
import { FIELD_OF, FIRST, JOB, NEXT, stepArt } from '@/components/flow/assessment';
import { useEmployee } from './useEmployee';
import styles from './onboard.module.css';

export type MapStep = { id: string; fieldId: string; title: string; depth: number; isNew?: boolean };

// geometry (px) of the drawing; the SVG and the boxes share it
const W = 1140;
const MID = W / 2;
const BOX_W = 330;
const ROW = 42;
const BOX_H = 34;
const GAP = 22;
const LEFT_X = 20;
const RIGHT_X = W - 20 - BOX_W;
const STAGE_MS = 300; // drawing, per stage
const PREP_MS = 2600; // after a course: how long the next one is « prepared »

/** The map's timeline (ms): grey map drawn, green wave, the skill just learned, the next training lit. */
function timeline(stageCount: number, after: boolean) {
  const drawn = stageCount * STAGE_MS + 300;
  const freshAt = drawn + 900 + 300;
  const lightAt = after ? freshAt + 1100 : drawn + 900 + 400;
  return { drawn, freshAt, lightAt };
}

type Placed = MapStep & { x: number; y: number; side: 'l' | 'r' };
type Stage = { depth: number; y: number; h: number; steps: Placed[] };

function layout(steps: MapStep[]) {
  const depths = [...new Set(steps.map((s) => s.depth))].sort((a, b) => a - b);
  const stages: Stage[] = [];
  let y = 0;
  for (const depth of depths) {
    const row = steps.filter((s) => s.depth === depth);
    const left = row.filter((_, i) => i % 2 === 0);
    const right = row.filter((_, i) => i % 2 === 1);
    const h = Math.max(left.length, right.length) * ROW;
    const place = (list: MapStep[], side: 'l' | 'r') =>
      list.map((s, k) => ({ ...s, side, x: side === 'l' ? LEFT_X : RIGHT_X, y: y + (h - list.length * ROW) / 2 + k * ROW }));
    stages.push({ depth, y, h, steps: [...place(left, 'l'), ...place(right, 'r')] });
    y += h + GAP;
  }
  return { stages, height: y - GAP };
}

/** The demo: the map of the role picked on the deck. `after`: once a course is finished, that skill turns green,
 * then the next course is « prepared » (a timer: the demo has no engine behind it). */
export function Parcours({ steps, acquired, after = false }: { steps: MapStep[]; acquired: Record<string, string[]>; after?: boolean }) {
  const router = useRouter();
  const session = useEmployee({ needRole: true });
  const [ready, setReady] = useState(false);
  const roleKey = session?.role?.id;
  const freshKey = session?.finished.at(-1);
  useEffect(() => {
    if (!after || !roleKey) return;
    const stageCount = new Set(steps.filter((st) => st.fieldId === (FIELD_OF[roleKey] ?? 'marketing')).map((st) => st.depth)).size;
    const t = setTimeout(() => setReady(true), timeline(stageCount, true).lightAt + 600 + PREP_MS);
    return () => {
      clearTimeout(t);
      setReady(false); // shown again later (Next keeps hidden pages alive): prepare again
    };
  }, [after, roleKey, freshKey, steps]);
  if (!session?.role) return null;

  const roleId = session.role.id;
  const mine = steps.filter((s) => s.fieldId === (FIELD_OF[roleId] ?? 'marketing'));
  const fresh = after ? session.finished.at(-1) : undefined;
  const known = acquired[session.person.userId] ?? [];
  const nextGuess = () => mine.find((s) => !known.includes(s.id) && s.id !== fresh)?.id;
  const firstId = after ? (NEXT[roleId]?.stepId ?? nextGuess()) : (FIRST[roleId]?.stepId ?? nextGuess());
  const why = (after ? NEXT[roleId]?.why : FIRST[roleId]?.why) ?? 'C’est la base de toutes les autres.';
  const first = mine.find((s) => s.id === firstId);
  const freshStep = mine.find((s) => s.id === fresh);
  const gender = (session.person.gender ?? 'F') as Gender;

  return (
    <ParcoursView
      job={JOB[roleId]?.[gender] ?? session.role.name[gender]}
      steps={mine}
      known={known}
      firstId={firstId}
      why={why}
      fresh={fresh}
      onFirst={() => router.push('/pret')}
      next={
        <div className={styles.prep} data-ready={ready || undefined} aria-live="polite">
          {ready ? (
            <p>
              <b>Ton 2e cours est prêt : « {first?.title} ».</b> {why}
            </p>
          ) : (
            <p>
              <b>On prépare ton 2e cours…</b> Il part de ce que tu viens de faire dans « {freshStep?.title} ».
              <span className={styles.prepBar} aria-hidden />
            </p>
          )}
        </div>
      }
    />
  );
}

/**
 * The map itself. `steps`: the role's skills; `known`: acquired before; `firstId`: the training that lights up.
 * `fresh` (after a course): the skill just validated, it turns green; the footer is then `next` (the next course).
 */
export function ParcoursView({ job, steps: mine, known: knownIds, firstId, why, fresh, onFirst, next }: {
  job: string;
  steps: MapStep[];
  known: string[];
  firstId: string | undefined;
  why: string;
  fresh?: string;
  onFirst?: () => void;
  next?: ReactNode;
}) {
  const after = !!fresh;
  const { stages, height } = layout(mine);
  const known = new Set(knownIds);
  const first = mine.find((s) => s.id === firstId);
  const doneCount = mine.filter((s) => known.has(s.id) || s.id === fresh).length;
  const freshStep = mine.find((s) => s.id === fresh);
  const todo = mine.length - doneCount;

  const { drawn, freshAt, lightAt } = timeline(stages.length, after);

  return (
    <div className={styles.parcours}>
      <header className={`enter ${styles.pHead}`}>
        <div>
          <div className="eyebrow">Ton parcours · {job}</div>
          <h1 className="h-fell">{todo} compétences à acquérir</h1>
          {after && freshStep ? (
            <p className={styles.pLede}>
              <b>« {freshStep.title} »</b> vient de passer au vert.
            </p>
          ) : (
            doneCount > 0 && (
              <p className={styles.pLede}>
                L’analyse a reconnu <b>{doneCount} compétences</b> que tu maîtrises déjà : elles sont en vert.
              </p>
            )
          )}
        </div>
        <ul className={styles.legend} aria-label="Légende">
          <li>
            <i data-k="done" /> Acquise
          </li>
          <li>
            <i data-k="todo" /> À acquérir
          </li>
          <li>
            <em className={styles.newTag}>New</em> Apparue ce mois-ci
          </li>
          <li>
            <i data-k="first" /> {after ? 'Ta prochaine formation' : 'Ta première formation'}
          </li>
        </ul>
      </header>

      <div className={styles.map} style={{ height, width: W }}>
        <svg width={W} height={height} aria-hidden>
          <line className={styles.spine} x1={MID} y1={-10} x2={MID} y2={height + 10} />
          {stages.map((st, si) =>
            st.steps.map((s) => {
              const sy = st.y + st.h / 2;
              const ty = s.y + BOX_H / 2;
              const x2 = s.side === 'l' ? s.x + BOX_W : s.x;
              const c = (MID + x2) / 2;
              return (
                <path key={s.id} className={styles.link} d={`M${MID} ${sy} C${c} ${sy} ${c} ${ty} ${x2} ${ty}`}
                  data-done={known.has(s.id) || undefined} data-first={s.id === firstId || undefined} data-fresh={s.id === fresh || undefined}
                  style={{ '--d': `${si * STAGE_MS + 150}ms`, '--green': `${drawn + si * 220}ms`, '--light': `${lightAt}ms`, '--fresh': `${freshAt}ms` } as CSSProperties} />
              );
            }),
          )}
          {stages.map((st, si) => (
            <rect key={st.depth} className={styles.knot} x={MID - 5} y={st.y + st.h / 2 - 5} width={10} height={10}
              transform={`rotate(45 ${MID} ${st.y + st.h / 2})`} style={{ '--d': `${si * STAGE_MS}ms` } as CSSProperties} />
          ))}
        </svg>

        {stages.map((st, si) =>
          st.steps.map((s) => (
            <div key={s.id} className={styles.skill} data-side={s.side} data-done={known.has(s.id) || undefined}
              data-first={s.id === firstId || undefined} data-fresh={s.id === fresh || undefined}
              style={{ top: s.y, left: s.x, width: BOX_W, height: BOX_H, '--d': `${si * STAGE_MS + 100}ms`,
                '--green': `${drawn + si * 220}ms`, '--light': `${lightAt}ms`, '--fresh': `${freshAt}ms` } as CSSProperties}>
              {/* eslint-disable-next-line @next/next/no-img-element -- painted skill object */}
              <img src={stepArt(s.id, s.depth)} alt="" />
              <span>{s.title}</span>
              {s.isNew && s.id !== fresh && <em className={styles.newTag}>New</em>}
              {s.id === firstId && <em className={styles.firstTag}>{after ? '2e formation' : '1re formation'}</em>}
              {s.id === fresh && <em className={styles.freshTag}>Nouvelle compétence</em>}
            </div>
          )),
        )}
      </div>

      <footer className={styles.bottom} style={{ '--light': `${lightAt}ms` } as CSSProperties}>
        {after ? (
          next
        ) : (
          <>
            <p>
              <b>L’analyse commence par « {first?.title} ».</b> {why}
            </p>
            <button className="cta" onClick={onFirst}>
              Voir ma première formation →
            </button>
          </>
        )}
      </footer>
    </div>
  );
}
