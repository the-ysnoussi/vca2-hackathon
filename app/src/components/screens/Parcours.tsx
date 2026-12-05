'use client';
// The skills the employee will learn, laid out like roadmap.sh: a spine of stages, the skills branching left and right
// on dotted lines. Everything is grey (nothing started yet); the first training the analysis picked lights up last.
import { useRouter } from 'next/navigation';
import type { CSSProperties } from 'react';
import { type Gender } from '@/components/flow/content';
import { FIELD_OF, FIRST, JOB, stepArt } from '@/components/flow/assessment';
import { useEmployee } from './useEmployee';
import styles from './onboard.module.css';

export type MapStep = { id: string; fieldId: string; title: string; depth: number };

const STAGES = ['Les fondations', 'Le quotidien', 'À l’échelle', 'Piloter', 'Transmettre'];

// geometry (px) of the drawing; the SVG and the boxes share it
const W = 1140;
const MID = W / 2;
const SPINE_W = 200;
const BOX_W = 330;
const ROW = 46;
const BOX_H = 38;
const GAP = 34;
const LEFT_X = 20;
const RIGHT_X = W - 20 - BOX_W;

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
      list.map((s, k) => ({
        ...s,
        side,
        x: side === 'l' ? LEFT_X : RIGHT_X,
        y: y + (h - list.length * ROW) / 2 + k * ROW,
      }));
    stages.push({ depth, y, h, steps: [...place(left, 'l'), ...place(right, 'r')] });
    y += h + GAP;
  }
  return { stages, height: y - GAP };
}

export function Parcours({ steps }: { steps: MapStep[] }) {
  const router = useRouter();
  const session = useEmployee({ needRole: true });
  if (!session?.role) return null;

  const roleId = session.role.id;
  const mine = steps.filter((s) => s.fieldId === (FIELD_OF[roleId] ?? 'marketing'));
  const { stages, height } = layout(mine);
  const firstId = FIRST[roleId]?.stepId ?? mine.find((s) => s.depth === 0)?.id;
  const first = mine.find((s) => s.id === firstId);
  const gender = (session.person.gender ?? 'F') as Gender;
  const job = JOB[roleId]?.[gender] ?? session.role.name[gender];
  const lightAt = stages.length * 380 + 500; // ms: after the whole map is drawn

  return (
    <div className={styles.parcours}>
      <header className={`enter ${styles.pHead}`}>
        <div>
          <div className="eyebrow">Ton parcours · {job}</div>
          <h1 className="h-fell">{mine.length} compétences à acquérir</h1>
        </div>
        <ul className={styles.legend} aria-label="Légende">
          <li>
            <i data-k="todo" /> À venir
          </li>
          <li>
            <i data-k="first" /> Ta première formation
          </li>
        </ul>
      </header>

      <div className={styles.map} style={{ height, width: W }}>
        <svg width={W} height={height} aria-hidden>
          <line className={styles.spine} x1={MID} y1={0} x2={MID} y2={height} />
          {stages.map((st, si) =>
            st.steps.map((s) => {
              const sy = st.y + st.h / 2;
              const ty = s.y + BOX_H / 2;
              const x1 = s.side === 'l' ? MID - SPINE_W / 2 : MID + SPINE_W / 2;
              const x2 = s.side === 'l' ? s.x + BOX_W : s.x;
              const c = (x1 + x2) / 2;
              return (
                <path key={s.id} className={styles.link} style={{ '--d': `${si * 380 + 200}ms` } as CSSProperties}
                  d={`M${x1} ${sy} C${c} ${sy} ${c} ${ty} ${x2} ${ty}`}
                  data-first={s.id === firstId || undefined} />
              );
            }),
          )}
        </svg>

        {stages.map((st, si) => (
          <div key={st.depth}>
            <div className={styles.stage} style={{ top: st.y + st.h / 2 - 22, left: MID - SPINE_W / 2, width: SPINE_W, '--d': `${si * 380}ms` } as CSSProperties}>
              <small>Palier {['I', 'II', 'III', 'IV', 'V'][si]}</small>
              {STAGES[si] ?? `Palier ${si + 1}`}
            </div>
            {st.steps.map((s) => (
              <div key={s.id} className={styles.skill} data-side={s.side} data-first={s.id === firstId || undefined}
                style={{ top: s.y, left: s.x, width: BOX_W, height: BOX_H, '--d': `${si * 380 + 150}ms`, '--light': `${lightAt}ms` } as CSSProperties}>
                {/* eslint-disable-next-line @next/next/no-img-element -- painted skill object */}
                <img src={stepArt(s.id, s.depth)} alt="" />
                <span>{s.title}</span>
                {s.id === firstId && <em>1re formation</em>}
              </div>
            ))}
          </div>
        ))}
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
