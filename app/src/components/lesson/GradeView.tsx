import type { LessonAttempt, RubricCriterion } from "@/lib/types";
import styles from "./lesson.module.css";

const pct = (n: number) => Math.round(n * 100);

export function GradeView({ attempt, rubric }: { attempt: LessonAttempt; rubric: RubricCriterion[] }) {
  const grade = attempt.grade;
  if (!grade) return null;
  const name = (id: string) => rubric.find((r) => r.id === id)?.criterion ?? id;
  const ok = grade.mastery >= 0.8;
  return (
    <section aria-label="Ta correction" className={styles.grade}>
      <span className={styles.kicker}>Ta correction</span>
      <div className={styles.score}>
        <b>{pct(grade.overall)} %</b>
        <p data-ok={ok || undefined}>
          {ok ? `Maîtrise ${pct(grade.mastery)} % : compétence validée.` : `Maîtrise ${pct(grade.mastery)} % : encore un effort, 80 % pour valider.`}
        </p>
      </div>
      <ul className={styles.crit}>
        {grade.scores.map((s) => (
          <li key={s.criterionId}>
            <div className={styles.critHead}>
              <span>{name(s.criterionId)}</span>
              <span className={styles.meter}>
                <i style={{ width: `${pct(s.score)}%` }} />
              </span>
              <span>{pct(s.score)}</span>
            </div>
            <p>{s.comment}</p>
          </li>
        ))}
      </ul>
      <div className={styles.cols}>
        <div>
          <h3>Ce qui marche</h3>
          <ul>
            {grade.strengths.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3>À corriger</h3>
          <ul>
            {grade.fixes.map((f, i) => (
              <li key={i}>
                <blockquote>{f.quote}</blockquote>
                {f.suggestion}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className={styles.next}>
        <b>La suite : </b>
        {grade.nextMove}
      </p>
    </section>
  );
}
