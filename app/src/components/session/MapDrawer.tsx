"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { LessonMap, LessonStation, StationKind, StationStatus } from "@/lib/types";
import styles from "./session.module.css";

const MAP_W = 340;
const NODE_H = 84;
const ROW = 122;
const PAD = 10;

const KIND_LABEL: Record<StationKind, string> = { foundation: "Fondation", station: "Station", goal: "Objectif" };
const STATUS_LABEL: Record<StationStatus, string> = { passed: "faite", current: "en cours", upcoming: "à venir" };

interface Placed {
  station: LessonStation;
  depth: number;
  cx: number;
  top: number;
  width: number;
}

/** depth = 0 for a station with no prerequisite, else 1 + the deepest prerequisite. Foundations sit at the bottom. */
function layout(stations: LessonStation[]): { placed: Placed[]; height: number } {
  const depths = new Map<string, number>();
  const depthOf = (s: LessonStation, seen: Set<string> = new Set()): number => {
    const known = depths.get(s.id);
    if (known !== undefined) return known;
    if (seen.has(s.id)) return 0;
    seen.add(s.id);
    const parents = s.requires.map((r) => stations.find((x) => x.id === r)).filter((x): x is LessonStation => Boolean(x));
    const d = parents.length === 0 ? 0 : 1 + Math.max(...parents.map((p) => depthOf(p, seen)));
    depths.set(s.id, d);
    return d;
  };
  stations.forEach((s) => depthOf(s));
  const maxDepth = Math.max(0, ...depths.values());
  const placed: Placed[] = [];
  for (let d = 0; d <= maxDepth; d++) {
    const layer = stations.filter((s) => depths.get(s.id) === d);
    const slot = MAP_W / Math.max(1, layer.length);
    const width = Math.min(172, Math.floor(slot - 10));
    layer.forEach((station, i) => {
      placed.push({ station, depth: d, cx: slot * (i + 0.5), top: PAD + (maxDepth - d) * ROW, width });
    });
  }
  return { placed, height: PAD * 2 + maxDepth * ROW + NODE_H };
}

export interface MapDrawerProps {
  open: boolean;
  onClose: () => void;
  map: LessonMap;
  statuses: Record<string, StationStatus>;
  artSrc: string;
  onPickPassed: (stationId: string) => void;
  onReset: () => Promise<void>;
}

export function MapDrawer({ open, onClose, map, statuses, artSrc, onPickPassed, onReset }: MapDrawerProps) {
  const panel = useRef<HTMLElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [resetting, setResetting] = useState(false);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });
  const { placed, height } = useMemo(() => layout(map.stations), [map.stations]);
  const at = (id: string) => placed.find((p) => p.station.id === id);

  useEffect(() => {
    if (!open) return;
    returnTo.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeButton.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab" || !panel.current) return;
      const focusable = Array.from(
        panel.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'),
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      returnTo.current?.focus();
    };
  }, [open]);

  const reset = async () => {
    setResetting(true);
    await onReset();
    setResetting(false);
    setConfirming(false);
  };

  return (
    <>
      <div className={styles.scrim} data-open={open || undefined} onClick={onClose} aria-hidden />
      <aside
        ref={panel}
        className={styles.drawer}
        data-open={open || undefined}
        role="dialog"
        aria-modal="true"
        aria-labelledby="lesson-map-title"
        inert={!open}
      >
        <header className={styles.drawerHead}>
          <div>
            <div className="eyebrow">Ma leçon</div>
            <h2 id="lesson-map-title">La carte de ta leçon</h2>
          </div>
          <button ref={closeButton} type="button" className={styles.close} onClick={onClose} aria-label="Fermer la carte">
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden>
              <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </header>

        <div className={styles.mapScroll}>
          <div className={styles.mapBox} style={{ width: MAP_W, height }}>
            <svg width={MAP_W} height={height} viewBox={`0 0 ${MAP_W} ${height}`} className={styles.edges} aria-hidden>
              <defs>
                <marker id="map-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
                  <path d="M1 1l6 3-6 3z" fill="var(--ink)" />
                </marker>
              </defs>
              {map.stations.flatMap((s) =>
                s.requires.map((r) => {
                  const from = at(r);
                  const to = at(s.id);
                  if (!from || !to) return null;
                  const x1 = from.cx;
                  const y1 = from.top;
                  const x2 = to.cx;
                  const y2 = to.top + NODE_H + 2;
                  const bend = Math.max(24, (y1 - y2) / 2);
                  return (
                    <path
                      key={`${r}-${s.id}`}
                      d={`M${x1} ${y1} C${x1} ${y1 - bend} ${x2} ${y2 + bend} ${x2} ${y2}`}
                      fill="none"
                      stroke="var(--ink)"
                      strokeOpacity="0.5"
                      strokeWidth="1"
                      markerEnd="url(#map-arrow)"
                    />
                  );
                }),
              )}
            </svg>

            {placed.map(({ station, cx, top, width }) => {
              const status = statuses[station.id] ?? "upcoming";
              const goal = station.kind === "goal";
              const body = (
                <>
                  <span className={styles.nodeKind}>
                    <i className={styles.nodeDot} data-status={status} aria-hidden />
                    {/* plain stations sit three to a row: their status alone fits; foundations and the goal keep their kind */}
                    {station.kind === "station" ? STATUS_LABEL[status] : `${KIND_LABEL[station.kind]} · ${STATUS_LABEL[status]}`}
                  </span>
                  <span className={styles.nodeTitle}>{station.title}</span>
                  {goal ? (
                    // eslint-disable-next-line @next/next/no-img-element -- painted skill object
                    <img src={artSrc} alt="" className={styles.nodeArt} />
                  ) : null}
                </>
              );
              const frame = { left: cx - width / 2, top, width, height: NODE_H };
              return status === "passed" ? (
                <button
                  key={station.id}
                  type="button"
                  className={styles.node}
                  data-status={status}
                  data-goal={goal || undefined}
                  style={frame}
                  onClick={() => {
                    onClose();
                    onPickPassed(station.id);
                  }}
                  aria-label={`${station.title}, faite. Revoir le résumé`}
                >
                  {body}
                </button>
              ) : (
                <div key={station.id} className={styles.node} data-status={status} data-goal={goal || undefined} style={frame}>
                  {body}
                </div>
              );
            })}
          </div>
        </div>

        <ul className={styles.legendList} aria-label="Légende">
          <li>
            <i className={styles.nodeDot} data-status="passed" aria-hidden /> faite
          </li>
          <li>
            <i className={styles.nodeDot} data-status="current" aria-hidden /> en cours
          </li>
          <li>
            <i className={styles.nodeDot} data-status="upcoming" aria-hidden /> à venir
          </li>
        </ul>
        <p className={styles.legendNote}>Les fondations sont en bas, ton objectif en haut. Une flèche va de ce qu&apos;il faut savoir vers ce que ça débloque.</p>

        <footer className={styles.drawerFoot}>
          {confirming ? (
            <span className={styles.confirm}>
              Tout ce que tu as fait ici sera effacé.
              <button type="button" className="alt" onClick={reset} disabled={resetting}>
                {resetting ? "Un instant…" : "Oui, recommencer"}
              </button>
              <button type="button" className="alt" onClick={() => setConfirming(false)} disabled={resetting}>
                Annuler
              </button>
            </span>
          ) : (
            <button type="button" className="alt" onClick={() => setConfirming(true)}>
              Recommencer la leçon
            </button>
          )}
        </footer>
      </aside>
    </>
  );
}
