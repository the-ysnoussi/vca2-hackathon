'use client';
// Ma carte: every skill of the employee's field on one map. A spine of tiers (I, II, III…), the skills branch off it,
// and a click opens the skill's course in a side panel (the familiar roadmap.sh pattern, drawn in our card world).
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { LessonKind, Roadmap, RoadmapNode, StepStatus } from '@/lib/types';
import type { FormState } from '../shared/form-state';
import { StepProgressForm } from './StepProgressForm';
import styles from './carte.module.css';

type ProgressAction = (prev: FormState, formData: FormData) => Promise<FormState>;

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
const TIERS = ['Les fondations', 'Le quotidien', 'À l’échelle', 'Piloter', 'Transmettre', 'Anticiper', 'Inventer'];
const STATUS: Record<StepStatus, string> = { done: 'Acquise', in_progress: 'En cours', available: 'À faire', locked: 'Verrouillée' };
const KIND: Record<LessonKind, string> = { demo: 'Démo', case: 'Cas réel', tutorial: 'Tuto' };
const ORDER: StepStatus[] = ['done', 'in_progress', 'available', 'locked'];

const minutes = (n: RoadmapNode) => n.lessons.reduce((t, l) => t + l.minutes, 0);
const lessonCount = (n: number) => `${n} leçon${n > 1 ? 's' : ''}`;

/** The status mark: a diamond like the card's corners, a padlock when locked. */
export function Mark({ status, className }: { status: StepStatus; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden className={`${styles.mark} ${className ?? ''}`} data-status={status}>
      {status === 'locked' ? (
        <>
          <rect x="3.5" y="7" width="9" height="7" rx="1" fill="none" stroke="currentColor" strokeWidth="1.3" />
          <path d="M5.5 7V5.2a2.5 2.5 0 0 1 5 0V7" fill="none" stroke="currentColor" strokeWidth="1.3" />
        </>
      ) : (
        <>
          <path d="M8 1.2 14.8 8 8 14.8 1.2 8Z" fill={status === 'done' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.3" />
          {status === 'done' && <path d="M5.3 8.1l1.8 1.8 3.6-3.9" fill="none" stroke="var(--paper)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />}
          {status === 'in_progress' && <path d="M8 4.6 11.4 8 8 11.4 4.6 8Z" fill="currentColor" />}
        </>
      )}
    </svg>
  );
}

function tiersOf(nodes: RoadmapNode[]) {
  const rows = new Map<number, RoadmapNode[]>();
  for (const n of nodes) rows.set(n.depth, [...(rows.get(n.depth) ?? []), n]);
  return [...rows.entries()].sort(([a], [b]) => a - b);
}

export function RoadmapView({
  roadmap,
  selectedStepId,
  action,
}: {
  roadmap: Roadmap;
  selectedStepId: string | null;
  action: ProgressAction;
}) {
  const { nodes, field } = roadmap;
  const [openId, setOpenId] = useState<string | null>(selectedStepId);
  const [closing, setClosing] = useState(false);
  const [lesson, setLesson] = useState(0);
  const mapRef = useRef<HTMLDivElement>(null);
  const [wires, setWires] = useState<{ id: string; d: string; locked: boolean }[]>([]);

  const node = nodes.find((n) => n.id === openId) ?? null;
  const done = nodes.filter((n) => n.status === 'done').length;
  const fresh = nodes.filter((n) => n.isNew);

  // The URL follows the open skill, so Le fil and the tutor can link straight to a course.
  const openStep = useCallback((id: string) => {
    setOpenId(id);
    setClosing(false);
    setLesson(0);
    history.replaceState(null, '', `?step=${encodeURIComponent(id)}`);
  }, []);
  const close = useCallback(() => {
    setClosing(true);
    setTimeout(() => {
      setOpenId(null);
      setClosing(false);
      history.replaceState(null, '', location.pathname);
    }, 260);
  }, []);

  useEffect(() => {
    if (!node) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [node, close]);

  // Hidden pages stay alive (cacheComponents): come back to a closed map.
  useLayoutEffect(() => () => setOpenId(null), []);

  // Dotted wires from each tier's hub on the spine to its skills, measured from the real layout.
  useLayoutEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const draw = () => {
      const box = map.getBoundingClientRect();
      const next: typeof wires = [];
      map.querySelectorAll<HTMLElement>('[data-id]').forEach((el) => {
        const hub = map.querySelector<HTMLElement>(`[data-hub="${el.dataset.depth}"]`);
        if (!hub) return;
        const h = hub.getBoundingClientRect();
        const r = el.getBoundingClientRect();
        const left = el.dataset.side === 'l';
        const hx = (left ? h.left : h.right) - box.left;
        const hy = h.top + h.height / 2 - box.top;
        const nx = (left ? r.right : r.left) - box.left;
        const ny = r.top + r.height / 2 - box.top;
        const mx = (hx + nx) / 2;
        next.push({ id: el.dataset.id!, d: `M${hx},${hy} C${mx},${hy} ${mx},${ny} ${nx},${ny}`, locked: el.dataset.status === 'locked' });
      });
      setWires(next);
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(map);
    return () => ro.disconnect();
  }, [nodes]);

  if (nodes.length === 0) return <p className={styles.empty}>Ta carte est vide pour l’instant.</p>;

  const parents = node ? node.parentIds.map((id) => nodes.find((n) => n.id === id)).filter((n): n is RoadmapNode => !!n) : [];

  return (
    <div className={styles.wrap}>
      <header className={styles.top}>
        <div>
          <div className="eyebrow">Ma carte · {field.name}</div>
          <h2 className="h-fell">Tes compétences</h2>
          <p className="lede">Choisis une compétence pour ouvrir son cours.</p>
        </div>
        <div className={styles.sum}>
          <p>
            <b>{done}</b> sur {nodes.length} compétences acquises
          </p>
          <div className="bar">
            <i style={{ width: `${(done / nodes.length) * 100}%` }} />
          </div>
          <ul className={styles.legend} aria-label="Légende">
            {ORDER.map((s) => (
              <li key={s}>
                <Mark status={s} />
                {STATUS[s]}
              </li>
            ))}
          </ul>
        </div>
      </header>

      {fresh.length > 0 && (
        <div className={styles.news}>
          <span className={styles.tag}>Nouveau</span>
          <p>
            Ton métier a bougé : {fresh.length > 1 ? `${fresh.length} compétences sont apparues` : 'une compétence est apparue'} ce mois-ci.
          </p>
          <button className="alt" onClick={() => openStep(fresh[0].id)}>
            Voir « {fresh[0].title} » →
          </button>
        </div>
      )}

      <div className={styles.map} ref={mapRef}>
        <svg className={styles.wires} aria-hidden>
          {wires.map((w) => (
            <path key={w.id} d={w.d} data-locked={w.locked || undefined} />
          ))}
        </svg>
        {tiersOf(nodes).map(([depth, row]) => {
          const sides = { l: row.filter((_, i) => i % 2 === 0), r: row.filter((_, i) => i % 2 === 1) };
          const tile = (n: RoadmapNode, side: 'l' | 'r') => (
            <button
              key={n.id}
              data-id={n.id}
              data-depth={depth}
              data-side={side}
              data-status={n.status}
              data-new={n.isNew || undefined}
              aria-current={n.id === openId ? 'step' : undefined}
              className={styles.node}
              onClick={() => openStep(n.id)}
            >
              <Mark status={n.status} />
              <span>
                <b>{n.title}</b>
                <small>
                  {STATUS[n.status]} · {lessonCount(n.lessons.length)} · {minutes(n)} min
                </small>
              </span>
              {n.isNew && <em className={styles.tag}>Nouveau</em>}
            </button>
          );
          return (
            <section key={depth} className={styles.tier} aria-label={`Palier ${ROMAN[depth]}`}>
              <div className={styles.side} data-side="l">{sides.l.map((n) => tile(n, 'l'))}</div>
              <div className={styles.hubCol}>
                <span className={styles.hub} data-hub={depth}>
                  <span>{ROMAN[depth] ?? depth + 1}</span>
                </span>
                <small>{TIERS[depth] ?? ''}</small>
              </div>
              <div className={styles.side} data-side="r">{sides.r.map((n) => tile(n, 'r'))}</div>
            </section>
          );
        })}
      </div>

      {node && (
        <>
          <div className={styles.scrim} data-closing={closing || undefined} onClick={close} />
          <aside className={styles.drawer} data-closing={closing || undefined} role="dialog" aria-modal="true" aria-labelledby="step-title">
            <header className={styles.dHead}>
              <span>
                Palier {ROMAN[node.depth]} · {TIERS[node.depth]}
              </span>
              <button className={styles.x} onClick={close} aria-label="Fermer">
                <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden>
                  <path d="M3 3l10 10M13 3 3 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
            </header>

            <div className={styles.dScroll} key={node.id}>
              <p className={styles.state} data-status={node.status}>
                <Mark status={node.status} />
                {STATUS[node.status]}
                {node.isNew && <em className={styles.tag}>Nouveau ce mois-ci</em>}
              </p>
              <h2 id="step-title" className={styles.dTitle}>
                {node.title}
              </h2>
              <p className={styles.desc}>{node.description}</p>

              {node.status === 'locked' && parents.length > 0 && (
                <div className={styles.need}>
                  <p>Pour la débloquer, termine d’abord :</p>
                  {parents.map((p) => (
                    <button key={p.id} onClick={() => openStep(p.id)}>
                      <Mark status={p.status} />
                      {p.title}
                    </button>
                  ))}
                </div>
              )}

              <h3 className="sec">
                Le cours · {lessonCount(node.lessons.length)} · {minutes(node)} min
              </h3>
              {node.lessons.length === 0 ? (
                <p className={styles.desc}>Le cours arrive bientôt.</p>
              ) : (
                <ol className={styles.lessons}>
                  {[...node.lessons].sort((a, b) => a.position - b.position).map((l, i) => (
                    <li key={l.id} data-open={lesson === i || undefined}>
                      <button aria-expanded={lesson === i} onClick={() => setLesson(lesson === i ? -1 : i)}>
                        <span className={styles.ln}>{ROMAN[i]}</span>
                        <span>
                          <small>
                            {KIND[l.kind]} · {l.minutes} min
                          </small>
                          <b>{l.title}</b>
                        </span>
                        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden className={styles.chev}>
                          <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </button>
                      {lesson === i && <p>{l.content}</p>}
                    </li>
                  ))}
                </ol>
              )}
            </div>

            <footer className={styles.dFoot}>
              <StepProgressForm key={node.id} stepId={node.id} status={node.status} action={action} />
            </footer>
          </aside>
        </>
      )}
    </div>
  );
}
