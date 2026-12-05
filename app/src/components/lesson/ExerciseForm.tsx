"use client";
// placeholder: Lane A restyles
import { useActionState } from "react";
import { FormMessage } from "../shared/FormMessage";
import { IDLE, type FormState } from "../shared/form-state";

type Action = (prev: FormState, formData: FormData) => Promise<FormState>;

export function ExerciseForm({
  stepId,
  deliverable,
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
    <form action={formAction} className="grid gap-3">
      <input type="hidden" name="stepId" value={stepId} />
      <label className="grid gap-1">
        <span className="text-sm">Ton livrable : {deliverable}</span>
        <textarea
          name="answer"
          required
          minLength={20}
          maxLength={4000}
          rows={10}
          defaultValue={defaultAnswer}
          disabled={pending}
          className="rounded border p-2"
        />
        {state.fieldErrors?.answer ? <span role="alert">{state.fieldErrors.answer}</span> : null}
      </label>
      <div>
        <button type="submit" disabled={pending} aria-busy={pending} className="rounded border px-4 py-2 disabled:opacity-60">
          Rendre mon exercice
        </button>
      </div>
      {pending ? <p role="status">Ton exercice est en cours de correction… (20 à 40 s)</p> : <FormMessage state={state} />}
    </form>
  );
}
