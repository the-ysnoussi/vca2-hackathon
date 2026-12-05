// placeholder: Lane A restyles
import Link from "next/link";
import type { FormState } from "../shared/form-state";
import type { LessonAttempt, LessonPlan } from "@/lib/types";
import { ExerciseForm } from "./ExerciseForm";
import { GradeView } from "./GradeView";
import { PrepareLessonForm } from "./PrepareLessonForm";
import { RichText } from "./RichText";
import { ThinkingSection } from "./ThinkingSection";

type Action = (prev: FormState, formData: FormData) => Promise<FormState>;

export function LessonView({
  lesson,
  attempts,
  canSubmit,
  canRegenerate,
  forUserId,
  prepareAction,
  submitAction,
}: {
  lesson: LessonPlan;
  attempts: LessonAttempt[];
  canSubmit: boolean;
  canRegenerate: boolean;
  forUserId: string | null;
  prepareAction: Action;
  submitAction: Action;
}) {
  const latest = attempts[0] ?? null;
  return (
    <article className="grid gap-6">
      <header className="grid gap-2">
        <p className="text-sm">{lesson.minutes} min</p>
        <h2 className="text-lg font-semibold">{lesson.objective}</h2>
        <div>
          <h3 className="font-semibold">Pourquoi pour toi</h3>
          <p>{lesson.whyForYou}</p>
        </div>
        <p className="text-sm">Objectif du cabinet : {lesson.companyObjective}</p>
      </header>

      {lesson.sections.map((section, i) => {
        if (section.kind === "hook" || section.kind === "check") return <ThinkingSection key={i} section={section} />;
        if (section.kind === "exercise" && section.exercise) {
          return (
            <section key={i} aria-label={section.title} className="grid gap-3 rounded border p-4">
              <h2 className="text-lg font-semibold">{section.title}</h2>
              <RichText text={section.body} />
              <div>
                <h3 className="font-semibold">Consigne</h3>
                <RichText text={section.exercise.instructions} />
              </div>
              <p>
                <strong>Livrable :</strong> {section.exercise.deliverable}
              </p>
              {section.exercise.workflowStep ? <p className="text-sm">Dans ton travail : {section.exercise.workflowStep}</p> : null}
              {latest?.grade ? <GradeView attempt={latest} rubric={lesson.rubric} /> : null}
              {canSubmit ? (
                <ExerciseForm
                  key={attempts.length}
                  stepId={lesson.stepId}
                  deliverable={section.exercise.deliverable}
                  defaultAnswer={latest?.answer ?? ""}
                  action={submitAction}
                />
              ) : null}
              <details>
                <summary className="cursor-pointer">Comment ce sera évalué</summary>
                <ul className="mt-2 grid gap-2">
                  {lesson.rubric.map((r) => (
                    <li key={r.id}>
                      <strong>{r.criterion}</strong> : {r.whatGoodLooksLike}
                    </li>
                  ))}
                </ul>
              </details>
            </section>
          );
        }
        return (
          <section key={i} aria-label={section.title} className="grid gap-2">
            <h2 className="text-lg font-semibold">{section.title}</h2>
            <RichText text={section.body} />
          </section>
        );
      })}

      {lesson.sources.length > 0 ? (
        <section aria-label="Sources">
          <h2 className="text-lg font-semibold">Sources</h2>
          <ul className="list-disc pl-5">
            {lesson.sources.map((s) => (
              <li key={`${s.kind}-${s.refId}`}>
                {s.url ? (
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline">
                    {s.label}
                  </a>
                ) : (
                  s.label
                )}
                {s.kind === "kb" ? " (base de connaissances du cabinet)" : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <footer className="flex flex-wrap items-start gap-6">
        <Link href="/app/carte" className="underline">
          Retour à ma carte
        </Link>
        {canRegenerate ? (
          <PrepareLessonForm stepId={lesson.stepId} forUserId={forUserId} action={prepareAction} regenerate />
        ) : null}
      </footer>
    </article>
  );
}
