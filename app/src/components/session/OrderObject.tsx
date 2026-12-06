"use client";

import { useLayoutEffect, useRef } from "react";
import type { OrderWorkObject } from "@/lib/types";
import type { ObjectProps } from "./workobjects";
import styles from "./session.module.css";

type Dir = "up" | "down";

/** A list the learner reorders with up/down buttons (keyboard friendly). Moves are animated (FLIP). */
export function OrderObject({ object, selection, onChange, revealed }: ObjectProps<OrderWorkObject>) {
  const byId = new Map(object.items.map((i) => [i.id, i]));
  const known = selection.filter((id) => byId.has(id));
  const order = [...known, ...object.items.map((i) => i.id).filter((id) => !known.includes(id))];

  const rows = useRef(new Map<string, HTMLLIElement>());
  const tops = useRef(new Map<string, number>());
  const focusAfter = useRef<{ id: string; dir: Dir } | null>(null);
  const signature = order.join("|");

  useLayoutEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    rows.current.forEach((el, id) => {
      const before = tops.current.get(id);
      const now = el.offsetTop;
      if (before !== undefined && Math.abs(before - now) > 1 && !reduced) {
        el.animate([{ transform: `translateY(${before - now}px)` }, { transform: "none" }], {
          duration: 260,
          easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
        });
      }
      tops.current.set(id, now);
    });
    const target = focusAfter.current;
    if (target) {
      focusAfter.current = null;
      const row = rows.current.get(target.id);
      const preferred = row?.querySelector<HTMLButtonElement>(`button[data-dir="${target.dir}"]:not([disabled])`);
      const other = row?.querySelector<HTMLButtonElement>("button:not([disabled])");
      (preferred ?? other)?.focus();
    }
  }, [signature]);

  const move = (index: number, dir: Dir) => {
    const to = dir === "up" ? index - 1 : index + 1;
    if (to < 0 || to >= order.length) return;
    const next = [...order];
    [next[index], next[to]] = [next[to], next[index]];
    focusAfter.current = { id: order[index], dir };
    onChange(next);
  };

  return (
    <div>
      <ol className={styles.steps} aria-label="Étapes à remettre dans l'ordre">
        {order.map((id, index) => {
          const item = byId.get(id);
          if (!item) return null;
          const right = revealed ? object.items[index]?.id === id : null;
          return (
            <li
              key={id}
              ref={(el) => {
                if (el) rows.current.set(id, el);
                else rows.current.delete(id);
              }}
              className={styles.step}
              data-right={right === null ? undefined : right}
            >
              <span className={styles.stepNo} aria-hidden>
                {index + 1}
              </span>
              <span className={styles.stepText}>{item.text}</span>
              {!revealed ? (
                <span className={styles.moves}>
                  <button type="button" data-dir="up" disabled={index === 0} onClick={() => move(index, "up")} aria-label={`Monter : ${item.text}`}>
                    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden>
                      <path d="M4 10l4-4 4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  <button type="button" data-dir="down" disabled={index === order.length - 1} onClick={() => move(index, "down")} aria-label={`Descendre : ${item.text}`}>
                    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden>
                      <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </span>
              ) : (
                <span className={styles.noteTag} data-tone={right ? "ok" : "alert"}>
                  {right ? "À sa place" : "Mal placée"}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      {revealed ? (
        <div className={styles.why}>
          <b>L&apos;ordre juste</b>
          <ol className={styles.rightOrder}>
            {object.items.map((i) => (
              <li key={i.id}>{i.text}</li>
            ))}
          </ol>
          <p>{object.explanation}</p>
        </div>
      ) : (
        <p className={styles.hint}>Utilise les flèches pour monter ou descendre une étape.</p>
      )}
    </div>
  );
}
