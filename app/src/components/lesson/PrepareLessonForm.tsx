"use client";
// placeholder: Lane A restyles
import { useActionState } from "react";
import { FormMessage } from "../shared/FormMessage";
import { IDLE, type FormState } from "../shared/form-state";

type Action = (prev: FormState, formData: FormData) => Promise<FormState>;

/** « Préparer ma leçon » (or « Regénérer »): a long server action (30 to 90 s) with a visible pending state. */
export function PrepareLessonForm({
  stepId,
  forUserId,
  action,
  regenerate = false,
}: {
  stepId: string;
  forUserId: string | null;
  action: Action;
  regenerate?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, IDLE);
  return (
    <form action={formAction} className="grid gap-3">
      <input type="hidden" name="stepId" value={stepId} />
      <input type="hidden" name="regenerate" value={regenerate ? "1" : ""} />
      <input type="hidden" name="forUserId" value={forUserId ?? ""} />
      <div>
        <button type="submit" disabled={pending} aria-busy={pending} className="rounded border px-4 py-2 disabled:opacity-60">
          {regenerate ? "Regénérer" : "Préparer ma leçon"}
        </button>
      </div>
      {pending ? (
        <p role="status">{regenerate ? "La leçon est regénérée… (30 à 60 s)" : "Ta leçon se prépare… (30 à 60 s)"}</p>
      ) : (
        <FormMessage state={state} />
      )}
    </form>
  );
}
