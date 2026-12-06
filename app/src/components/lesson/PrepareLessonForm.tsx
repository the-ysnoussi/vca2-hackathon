"use client";
import { useActionState } from "react";
import { FormMessage } from "../shared/FormMessage";
import { IDLE, type FormState } from "../shared/form-state";
import styles from "./lesson.module.css";

type Action = (prev: FormState, formData: FormData) => Promise<FormState>;

/** « Préparer ma leçon » (or « Regénérer »): a long server action (30 to 90 s) with a visible pending state. */
export function PrepareLessonForm({
  stepId,
  forUserId,
  action,
  regenerate = false,
  pendingText,
}: {
  stepId: string;
  forUserId: string | null;
  action: Action;
  regenerate?: boolean;
  /** overrides the text shown while the action runs */
  pendingText?: string;
}) {
  const [state, formAction, pending] = useActionState(action, IDLE);
  return (
    <form action={formAction} style={{ display: "grid", gap: 12, justifyItems: regenerate ? "start" : "center" }}>
      <input type="hidden" name="stepId" value={stepId} />
      <input type="hidden" name="regenerate" value={regenerate ? "1" : ""} />
      <input type="hidden" name="forUserId" value={forUserId ?? ""} />
      <button type="submit" className={regenerate ? "alt" : "cta"} disabled={pending} aria-busy={pending}>
        {pending ? "Écriture en cours…" : regenerate ? "Regénérer" : "Préparer ma leçon →"}
      </button>
      {pending ? (
        <p role="status" className={styles.status}>
          {pendingText ?? (regenerate ? "La leçon est réécrite (30 à 60 s)." : "Ta leçon s’écrit à partir de ton poste et des règles du cabinet (30 à 60 s).")}
        </p>
      ) : (
        <FormMessage state={state} />
      )}
    </form>
  );
}
