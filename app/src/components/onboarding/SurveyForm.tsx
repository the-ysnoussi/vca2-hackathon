"use client";
// placeholder: Lane A restyles
import { useActionState } from "react";
import type { SurveyQuestion } from "@/lib/types";
import { FieldError, FormMessage } from "../shared/FormMessage";
import { IDLE, type FormState } from "../shared/form-state";
import { SubmitButton } from "../shared/SubmitButton";

type SurveyAction = (prev: FormState, formData: FormData) => Promise<FormState>;

function Question({ q, state }: { q: SurveyQuestion; state: FormState }) {
  let control: React.ReactNode = null;
  if (q.kind === "single" || q.kind === "multi") {
    control = (q.options ?? []).map((o) => (
      <label key={o.value} className="block">
        <input type={q.kind === "single" ? "radio" : "checkbox"} name={q.id} value={o.value} /> {o.label}
      </label>
    ));
  } else if (q.kind === "scale") {
    const max = q.scaleMax ?? 5;
    control = (
      <div>
        <div className="flex gap-3">
          {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
            <label key={n}>
              <input type="radio" name={q.id} value={n} /> {n}
            </label>
          ))}
        </div>
        {q.scaleLabels ? (
          <p className="text-sm">
            1 : {q.scaleLabels.min} · {max} : {q.scaleLabels.max}
          </p>
        ) : null}
      </div>
    );
  } else {
    control = <textarea name={q.id} rows={3} maxLength={500} className="w-full border p-2" aria-label={q.label} />;
  }
  return (
    <fieldset className="grid gap-1">
      <legend className="font-medium">
        {q.label}
        {q.required ? "" : " (facultatif)"}
      </legend>
      {q.help ? <p className="text-sm">{q.help}</p> : null}
      {control}
      <FieldError state={state} name={q.id} />
    </fieldset>
  );
}

export function SurveyForm({ questions, action }: { questions: SurveyQuestion[]; action: SurveyAction }) {
  const [state, formAction] = useActionState(action, IDLE);
  return (
    <form action={formAction} className="grid gap-6">
      {questions.map((q) => (
        <Question key={q.id} q={q} state={state} />
      ))}
      <FormMessage state={state} />
      <div>
        <SubmitButton pendingLabel="Envoi…">C&apos;est parti</SubmitButton>
      </div>
    </form>
  );
}
