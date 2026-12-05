"use client";
import { useActionState } from "react";
import { FormMessage } from "../shared/FormMessage";
import { IDLE, type FormState } from "../shared/form-state";
import styles from "./lesson.module.css";

type Action = (prev: FormState, formData: FormData) => Promise<FormState>;

export function ExerciseForm({
  stepId,
  defaultAnswer,
  action,
}: {
  stepId: string;
  deliverable: string;
  defaultAnswer: string;
  action: Action;
}) {
  const [state, formAction, pending] = useActionState(action, IDLE);
  return (
    <form action={formAction}>
      <input type="hidden" name="stepId" value={stepId} />
      <label className={styles.field}>
        <span>Ta réponse</span>
        <textarea
          name="answer"
          required
          minLength={20}
          maxLength={4000}
          rows={10}
          defaultValue={defaultAnswer}
          disabled={pending}
          placeholder="Écris ton livrable ici, comme tu l’enverrais."
        />
        {state.fieldErrors?.answer ? <span role="alert">{state.fieldErrors.answer}</span> : null}
      </label>
      <div className={styles.submit}>
        <button type="submit" className="cta" disabled={pending} aria-busy={pending}>
          {pending ? "Correction en cours…" : "Rendre mon exercice"}
        </button>
        {pending ? (
          <p role="status" className={styles.status}>
            Le correcteur relit ton travail avec les règles du cabinet (20 à 40 s).
          </p>
        ) : (
          <FormMessage state={state} />
        )}
      </div>
    </form>
  );
}
