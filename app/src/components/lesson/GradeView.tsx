// placeholder: Lane A restyles
import type { LessonAttempt, RubricCriterion } from "@/lib/types";

const pct = (n: number) => `${Math.round(n * 100)} %`;

export function GradeView({ attempt, rubric }: { attempt: LessonAttempt; rubric: RubricCriterion[] }) {
  const grade = attempt.grade;
  if (!grade) return null;
  const name = (id: string) => rubric.find((r) => r.id === id)?.criterion ?? id;
  return (
    <section aria-label="Ta correction" className="grid gap-4 rounded border p-4">
      <h2 className="text-lg font-semibold">Ta correction</h2>
      <p>
        Note globale : <strong>{pct(grade.overall)}</strong>. Maîtrise : <strong>{pct(grade.mastery)}</strong>
        {grade.mastery >= 0.8 ? " : étape validée." : " : encore un effort pour valider l'étape (80 % demandé)."}
      </p>
      <ul className="grid gap-2">
        {grade.scores.map((s) => (
          <li key={s.criterionId}>
            <strong>{name(s.criterionId)}</strong> : {pct(s.score)}
            <p>{s.comment}</p>
          </li>
        ))}
      </ul>
      <div>
        <h3 className="font-semibold">Ce qui marche</h3>
        <ul className="list-disc pl-5">
          {grade.strengths.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ul>
      </div>
      <div>
        <h3 className="font-semibold">À corriger</h3>
        <ul className="grid gap-3">
          {grade.fixes.map((f, i) => (
            <li key={i}>
              <blockquote className="border-l-2 pl-3 italic">{f.quote}</blockquote>
              <p>{f.suggestion}</p>
            </li>
          ))}
        </ul>
      </div>
      <p>
        <strong>La suite :</strong> {grade.nextMove}
      </p>
    </section>
  );
}
