"use client";
// The one action of a skill's panel: start the course, then mark it done.
import { useActionState } from "react";
import { IS_MVP } from "@/lib/base";
import type { StepStatus } from "@/lib/types";
import { IDLE, type FormState } from "../shared/form-state";
import styles from "./carte.module.css";

type ProgressAction = (prev: FormState, formData: FormData) => Promise<FormState>;

export function StepProgressForm({
  stepId,
  status,
  action,
}: {
  stepId: string;
  status: StepStatus;
  action: ProgressAction;
}) {
  const [state, formAction, pending] = useActionState(action, IDLE);
  const message =
    state.status !== "idle" && state.message ? (
      <p role={state.status === "error" ? "alert" : "status"} className={styles.msg} data-error={state.status === "error" || undefined}>
        {state.message}
      </p>
    ) : null;

  if (status === "locked") return <p className={styles.note}>Termine d’abord les compétences du palier précédent.</p>;
  if (status === "done")
    return (
      <>
        {message}
        <p className={styles.note}>Compétence acquise. Le cours reste ouvert si tu veux le revoir.</p>
      </>
    );
  // MVP: a skill is validated only by the lesson's graded exercise, never by a button
  if (IS_MVP) return <p className={styles.note}>Ta compétence se valide avec l’exercice final de la leçon.</p>;
  return (
    <form action={formAction} className={styles.form}>
      {message}
      <input type="hidden" name="stepId" value={stepId} />
      <button type="submit" name="status" value={status === "available" ? "in_progress" : "done"} className="alt" disabled={pending}>
        {pending ? "Un instant…" : status === "available" ? "Marquer comme commencé" : "J’ai terminé ce cours"}
      </button>
    </form>
  );
}
