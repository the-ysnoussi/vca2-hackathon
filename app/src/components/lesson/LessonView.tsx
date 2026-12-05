// Ma leçon (design lane): a course page. Ali's lesson plan, attempts and actions are unchanged.
import Link from "next/link";
import type { FormState } from "../shared/form-state";
import type { LessonAttempt, LessonPlan } from "@/lib/types";
import { ExerciseForm } from "./ExerciseForm";
import { GradeView } from "./GradeView";
import { LessonToc } from "./LessonToc";
import { PrepareLessonForm } from "./PrepareLessonForm";
import { RichText } from "./RichText";
import { ThinkingSection } from "./ThinkingSection";
import { stepArt } from "./art";
import styles from "./lesson.module.css";

type Action = (prev: FormState, formData: FormData) => Promise<FormState>;

const TAG: Record<string, string> = { hook: "Pause", check: "Vérifie", exercise: "Exercice" };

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
  const toc = lesson.sections.map((s, i) => ({ id: `s${i}`, title: s.title, tag: TAG[s.kind] ?? null }));

  return (
    <div className={styles.wrap}>
      <LessonToc items={toc} />

      <article style={{ minWidth: 0 }}>
        <header className={`enter ${styles.head}`}>
          <div>
            <div className="eyebrow">Ma leçon · {lesson.minutes} min</div>
            <h1>{lesson.objective}</h1>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element -- painted skill object */}
          <img src={stepArt(lesson.stepId)} alt="" />
        </header>
        <div className={styles.why}>
          <b>Pourquoi pour toi</b>
          <p>{lesson.whyForYou}</p>
        </div>
        <p className={styles.goal}>Objectif du cabinet : {lesson.companyObjective}</p>

        {lesson.sections.map((section, i) => {
          const id = `s${i}`;
          if (section.kind === "hook" || section.kind === "check") return <ThinkingSection key={i} id={id} section={section} />;
          if (section.kind === "exercise" && section.exercise) {
            return (
              <section key={i} id={id} aria-label={section.title} className={styles.sheet}>
                <span className={styles.kicker}>Exercice · à rendre</span>
                <h2>{section.title}</h2>
                <RichText text={section.body} />
                <div className={styles.brief}>
                  <h3>Consigne</h3>
                  <RichText text={section.exercise.instructions} />
                </div>
                <dl className={styles.deliver}>
                  <dt>Livrable</dt>
                  <dd>{section.exercise.deliverable}</dd>
                  {section.exercise.workflowStep ? (
                    <>
                      <dt>Dans ton travail</dt>
                      <dd>{section.exercise.workflowStep}</dd>
                    </>
                  ) : null}
                </dl>
                {canSubmit ? (
                  <ExerciseForm
                    key={attempts.length}
                    stepId={lesson.stepId}
                    deliverable={section.exercise.deliverable}
                    defaultAnswer={latest?.answer ?? ""}
                    action={submitAction}
                  />
                ) : null}
                {latest?.grade ? <GradeView attempt={latest} rubric={lesson.rubric} /> : null}
                <details className={styles.rubric}>
                  <summary>Comment ce sera évalué</summary>
                  <ul>
                    {lesson.rubric.map((r) => (
                      <li key={r.id}>
                        <b>{r.criterion}</b>
                        <span>{r.whatGoodLooksLike}</span>
                      </li>
                    ))}
                  </ul>
                </details>
              </section>
            );
          }
          return (
            <section key={i} id={id} aria-label={section.title} className={styles.section}>
              <h2>{section.title}</h2>
              <RichText text={section.body} />
            </section>
          );
        })}

        {lesson.sources.length > 0 ? (
          <section aria-label="Sources" className={styles.sources}>
            <span className={styles.kicker}>Sources de cette leçon</span>
            <ul>
              {lesson.sources.map((s) => (
                <li key={`${s.kind}-${s.refId}`}>
                  {s.url ? (
                    <a href={s.url} target="_blank" rel="noopener noreferrer">
                      {s.label}
                    </a>
                  ) : (
                    s.label
                  )}
                  {s.kind === "kb" ? " · base de connaissances du cabinet" : null}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <footer className={styles.end}>
          <Link href="/app/carte" className="alt">
            ← Retour à ma carte
          </Link>
          {canRegenerate ? (
            <PrepareLessonForm stepId={lesson.stepId} forUserId={forUserId} action={prepareAction} regenerate />
          ) : null}
        </footer>
      </article>
    </div>
  );
}
