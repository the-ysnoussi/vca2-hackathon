"use client";

import type { FlagWorkObject } from "@/lib/types";
import type { ObjectProps } from "./workobjects";
import styles from "./session.module.css";

function FlagMark() {
  return (
    <svg viewBox="0 0 12 14" width="9" height="11" aria-hidden className={styles.flagMark}>
      <path d="M2 1v12M2 2h8l-2 2.6L10 7H2" fill="currentColor" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

type Verdict = "hit" | "miss" | "false";

const VERDICT_LABEL: Record<Verdict, string> = {
  hit: "Bien repérée",
  miss: "Tu l'as laissée passer",
  false: "Rien à reprocher ici",
};

/** A real-looking draft on a paper sheet: tap a sentence to flag it, then check. */
export function FlagObject({ object, selection, onChange, revealed }: ObjectProps<FlagWorkObject>) {
  const toggle = (id: string) => onChange(selection.includes(id) ? selection.filter((s) => s !== id) : [...selection, id]);
  const verdictOf = (id: string, flawed: boolean): Verdict | null => {
    const flagged = selection.includes(id);
    if (flawed) return flagged ? "hit" : "miss";
    return flagged ? "false" : null;
  };
  const notes = object.sentences
    .map((s) => ({ s, verdict: verdictOf(s.id, s.flawed) }))
    .filter((n): n is { s: (typeof object.sentences)[number]; verdict: Verdict } => n.verdict !== null);

  return (
    <div>
      <div className={styles.draft} role="group" aria-label="Brouillon à relire">
        <p>
          {object.sentences.map((s) => {
            const flagged = selection.includes(s.id);
            const verdict = revealed ? verdictOf(s.id, s.flawed) : null;
            return (
              <span key={s.id}>
                <button
                  type="button"
                  className={styles.sentence}
                  aria-pressed={flagged}
                  data-flagged={flagged || undefined}
                  data-verdict={verdict ?? undefined}
                  disabled={revealed}
                  onClick={() => toggle(s.id)}
                >
                  {s.text}
                  {flagged ? <FlagMark /> : null}
                </button>{" "}
              </span>
            );
          })}
        </p>
      </div>
      {!revealed ? (
        <p className={styles.hint}>
          {selection.length === 0
            ? "Touche les phrases qui posent problème. Si tu n'en vois aucune, vérifie directement."
            : `${selection.length} phrase${selection.length > 1 ? "s" : ""} marquée${selection.length > 1 ? "s" : ""}.`}
        </p>
      ) : (
        <ul className={styles.notes}>
          {notes.map(({ s, verdict }) => (
            <li key={s.id} data-verdict={verdict}>
              <span className={styles.noteTag}>{VERDICT_LABEL[verdict]}</span>
              <q>{s.text}</q>
              {s.why ? <p>{s.why}</p> : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
