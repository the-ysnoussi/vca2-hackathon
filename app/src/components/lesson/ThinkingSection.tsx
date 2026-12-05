"use client";
// placeholder: Lane A restyles
import { useId, useState } from "react";
import type { LessonSection } from "@/lib/types";
import { RichText } from "./RichText";

/** hook (a prediction kept client-side) and check (answer, then reveal the answer key). Nothing is sent to the server. */
export function ThinkingSection({ section }: { section: LessonSection }) {
  const id = useId();
  const [shown, setShown] = useState(false);
  const isCheck = section.kind === "check";
  return (
    <section aria-labelledby={`${id}-t`} className="grid gap-3 rounded border p-4">
      <h2 id={`${id}-t`} className="text-lg font-semibold">
        {section.title}
      </h2>
      <RichText text={section.body} />
      {section.question ? <p className="font-medium">{section.question}</p> : null}
      {section.options && section.options.length > 0 ? (
        <ul className="grid gap-1">
          {section.options.map((option, i) => (
            <li key={i}>
              <label className="flex gap-2">
                <input type="radio" name={`${id}-choice`} /> {option}
              </label>
            </li>
          ))}
        </ul>
      ) : null}
      <label className="grid gap-1">
        <span className="text-sm">{isCheck ? "Ta réponse" : "Ta prédiction"}</span>
        <textarea rows={3} maxLength={1500} className="rounded border p-2" />
      </label>
      {isCheck && section.answerKey ? (
        <div>
          <button type="button" aria-expanded={shown} onClick={() => setShown((v) => !v)} className="rounded border px-3 py-1">
            {shown ? "Masquer la réponse attendue" : "Voir la réponse attendue"}
          </button>
          {shown ? <p className="mt-2">{section.answerKey}</p> : null}
        </div>
      ) : null}
    </section>
  );
}
