'use client';
// The employee's skill map after the analysis, laid out like roadmap.sh: a spine, the skills branching left and right
// on dotted lines. Green = already mastered (the analysis recognised it), grey = to learn, a red « NEW » = added to the
// job recently. The first training the analysis picked lights up last.
import { useRouter } from 'next/navigation';
import type { CSSProperties } from 'react';
import { type Gender } from '@/components/flow/content';
import { FIELD_OF, FIRST, JOB, stepArt } from '@/components/flow/assessment';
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

export function Parcours({ steps, acquired }: { steps: MapStep[]; acquired: Record<string, string[]> }) {
  const router = useRouter();
  const session = useEmployee({ needRole: true });
  if (!session?.role) return null;

  const roleId = session.role.id;
  const mine = steps.filter((s) => s.fieldId === (FIELD_OF[roleId] ?? 'marketing'));
  const { stages, height } = layout(mine);
  const known = new Set(acquired[session.person.userId] ?? []);
  const firstId = FIRST[roleId]?.stepId ?? mine.find((s) => !known.has(s.id))?.id;
  const first = mine.find((s) => s.id === firstId);
  const gender = (session.person.gender ?? 'F') as Gender;
  const job = JOB[roleId]?.[gender] ?? session.role.name[gender];
  const doneCount = mine.filter((s) => known.has(s.id)).length;
  const todo = mine.length - doneCount;

  const drawn = stages.length * STAGE_MS + 300; // the grey map is drawn
  const lightAt = drawn + 900 + 400; // after the green wave, the first training

  return (
    <div className={styles.parcours}>
      <header className={`enter ${styles.pHead}`}>
        <div>
          <div className="eyebrow">Ton parcours · {job}</div>
          <h1 className="h-fell">{todo} compétences à acquérir</h1>
          {doneCount > 0 && (
            <p className={styles.pLede}>
              L’analyse a reconnu <b>{doneCount} compétences</b> que tu maîtrises déjà : elles sont en vert.
            </p>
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
            <i data-k="first" /> Ta première formation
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
                  data-done={known.has(s.id) || undefined} data-first={s.id === firstId || undefined}
                  style={{ '--d': `${si * STAGE_MS + 150}ms`, '--green': `${drawn + si * 220}ms`, '--light': `${lightAt}ms` } as CSSProperties} />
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
              data-first={s.id === firstId || undefined}
              style={{ top: s.y, left: s.x, width: BOX_W, height: BOX_H, '--d': `${si * STAGE_MS + 100}ms`,
                '--green': `${drawn + si * 220}ms`, '--light': `${lightAt}ms` } as CSSProperties}>
              {/* eslint-disable-next-line @next/next/no-img-element -- painted skill object */}
              <img src={stepArt(s.id, s.depth)} alt="" />
              <span>{s.title}</span>
              {s.isNew && <em className={styles.newTag}>New</em>}
              {s.id === firstId && <em className={styles.firstTag}>1re formation</em>}
            </div>
          )),
        )}
      </div>

      <footer className={styles.bottom} style={{ '--light': `${lightAt}ms` } as CSSProperties}>
        <p>
          <b>L’analyse commence par « {first?.title} ».</b> {FIRST[roleId]?.why ?? 'C’est la base de toutes les autres.'}
        </p>
        <button className="cta" onClick={() => router.push('/pret')}>
          Voir ma première formation →
        </button>
      </footer>
    </div>
  );
}
