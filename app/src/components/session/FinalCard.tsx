"use client";

import { useState } from "react";
import { GradeView } from "@/components/lesson/GradeView";
import type { LessonAttempt, LessonMap } from "@/lib/types";
import type { SessionError } from "./state";
import styles from "./session.module.css";

export interface FinalCardProps {
  map: LessonMap;
  attempt: LessonAttempt | null;
  busy: boolean;
  error: SessionError | null;
  onSubmit: (answer: string) => void;
}

export function FinalCard({ map, attempt, busy, error, onSubmit }: FinalCardProps) {
  const exercise = map.finalExercise;
  const [answer, setAnswer] = useState(attempt?.answer ?? "");
  const length = answer.trim().length;
  const ready = length >= 20 && length <= 4000;
  const finalError = error?.scope === "final" ? error : null;

  return (
    <section className={styles.stage} aria-label="Ton exercice">
      <div className={styles.stageIn}>
        <p className={styles.crumb}>Dernière étape · à rendre</p>
        <h2 className={styles.instruction}>{exercise.title}</h2>
        <p className={styles.goalLine}>Objectif du cabinet : {map.companyObjective}</p>

        <div className={styles.sheet}>
          <p className={styles.sheetText}>{exercise.instructions}</p>
          <dl className={styles.deliver}>
            <dt>Livrable</dt>
            <dd>{exercise.deliverable}</dd>
            {exercise.workflowStep ? (
              <>
                <dt>Dans ton travail</dt>
                <dd>{exercise.workflowStep}</dd>
              </>
            ) : null}
          </dl>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (ready && !busy) onSubmit(answer.trim());
            }}
          >
            <label className={styles.field}>
              <span>Ton exercice</span>
              <textarea
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                rows={9}
                maxLength={4000}
                placeholder="Écris ici, comme tu le ferais dans ton travail."
                disabled={busy}
              />
            </label>
            <div className={styles.submitRow}>
              <button type="submit" className="cta" disabled={!ready || busy} aria-busy={busy}>
                {busy ? "Le tuteur te lit…" : attempt ? "Rendre une nouvelle version" : "Rendre mon exercice"}
              </button>
              <span className={styles.count}>{length < 20 ? `Encore ${20 - length} caractères au minimum` : `${length} / 4000`}</span>
            </div>
          </form>

          {busy ? (
            <div className={styles.wait} role="status">
              {/* eslint-disable-next-line @next/next/no-img-element -- painted hourglass */}
              <img src="/icons/loading.webp" alt="" />
              <p>Le tuteur lit ton exercice…</p>
            </div>
          ) : null}
          {finalError ? (
            <p className={styles.error} role="alert">
              {finalError.message}{" "}
              <button type="button" className="alt" onClick={finalError.retry}>
                Réessayer
              </button>
            </p>
          ) : null}

          <details className={styles.rubric}>
            <summary>Comment ce sera évalué</summary>
            <ul>
              {map.rubric.map((r) => (
                <li key={r.id}>
                  <b>{r.criterion}</b>
                  <span>{r.whatGoodLooksLike}</span>
                </li>
              ))}
            </ul>
          </details>
        </div>

        {attempt?.grade ? <GradeView attempt={attempt} rubric={map.rubric} /> : null}
      </div>
    </section>
  );
}
