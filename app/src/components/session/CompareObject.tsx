"use client";

import type { CompareWorkObject } from "@/lib/types";
import type { ObjectProps } from "./workobjects";
import styles from "./session.module.css";

/** Two versions on paper, side by side: pick the one that holds up. */
export function CompareObject({ object, selection, onChange, revealed }: ObjectProps<CompareWorkObject>) {
  const chosen = selection[0] ?? null;
  return (
    <div>
      <div className={styles.pair} role="group" aria-label="Deux versions">
        {(["a", "b"] as const).map((key) => {
          const side = object[key];
          const better = revealed && object.better === key;
          const missed = revealed && chosen === key && !better;
          return (
            <button
              key={key}
              type="button"
              className={styles.version}
              aria-pressed={chosen === key}
              data-better={better || undefined}
              data-missed={missed || undefined}
              disabled={revealed}
              onClick={() => onChange([key])}
            >
              <span className={styles.kicker}>{side.label}</span>
              <span className={styles.versionText}>{side.text}</span>
              {revealed ? (
                <span className={styles.noteTag} data-tone={better ? "ok" : missed ? "alert" : undefined}>
                  {better ? "La plus solide" : missed ? "Ton choix" : "Moins solide"}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
      {revealed ? (
        <div className={styles.why}>
          <b>Pourquoi</b>
          <p>{object.why}</p>
        </div>
      ) : null}
    </div>
  );
}
