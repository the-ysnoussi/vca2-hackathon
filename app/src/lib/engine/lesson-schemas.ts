/** zod schemas of the lesson-architect and grader JSON outputs, plus the exercise input. No server-only: scripts use it. */
import { z } from "zod";

const nullableText = z.string().trim().min(1).max(2000).nullish().transform((v) => v ?? null);

const SectionSchema = z.object({
  kind: z.enum(["hook", "explain", "example", "exercise", "check"]),
  title: z.string().trim().min(1).max(160),
  body: z.string().trim().min(1).max(3500),
  question: nullableText,
  options: z.array(z.string().trim().min(1).max(300)).max(6).nullish().transform((v) => (v && v.length > 0 ? v : null)),
  answerKey: nullableText,
  exercise: z
    .object({
      instructions: z.string().trim().min(1).max(2500),
      deliverable: z.string().trim().min(1).max(400),
      workflowStep: z.string().trim().min(1).max(200).nullish().transform((v) => v ?? null),
    })
    .nullish()
    .transform((v) => v ?? null),
});

const RubricSchema = z.object({
  id: z.string().trim().min(1).max(60),
  criterion: z.string().trim().min(1).max(300),
  whatGoodLooksLike: z.string().trim().min(1).max(600),
});

const SourceSchema = z.object({
  kind: z.enum(["feed", "kb"]),
  refId: z.string().trim().min(1).max(120),
  label: z.string().trim().min(1).max(200),
  url: z.string().trim().max(600).nullish().transform((v) => v || null),
});

/** LessonPlan minus id / userId / stepId / model / generatedAt (the engine adds them). */
export const LessonAgentSchema = z
  .object({
    objective: z.string().trim().min(1).max(400),
    companyObjective: z.string().trim().min(1).max(500),
    whyForYou: z.string().trim().min(1).max(700),
    sections: z.array(SectionSchema).min(4).max(6),
    rubric: z.array(RubricSchema).min(3).max(4),
    sources: z.array(SourceSchema).max(8),
    minutes: z.coerce.number().int().min(5).max(20),
  })
  .superRefine((plan, ctx) => {
    const exercises = plan.sections.filter((s) => s.kind === "exercise");
    if (exercises.length !== 1 || !exercises[0].exercise) {
      ctx.addIssue({ code: "custom", path: ["sections"], message: "il faut exactement une section exercise avec son champ exercise renseigné" });
    }
    if (!plan.sections.some((s) => s.kind === "hook")) ctx.addIssue({ code: "custom", path: ["sections"], message: "il manque la section hook" });
    if (!plan.sections.some((s) => s.kind === "check")) ctx.addIssue({ code: "custom", path: ["sections"], message: "il manque la section check" });
    if (new Set(plan.rubric.map((r) => r.id)).size !== plan.rubric.length) {
      ctx.addIssue({ code: "custom", path: ["rubric"], message: "les id des critères doivent être uniques" });
    }
  });
export type LessonAgentOutput = z.infer<typeof LessonAgentSchema>;

const unit = z.coerce.number().min(0).max(1);

export const GradeAgentSchema = z.object({
  overall: unit,
  scores: z.array(z.object({ criterionId: z.string().trim().min(1).max(60), score: unit, comment: z.string().trim().min(1).max(500) })).min(1).max(8),
  strengths: z.array(z.string().trim().min(1).max(500)).min(1).max(3),
  fixes: z.array(z.object({ quote: z.string().trim().min(1).max(500), suggestion: z.string().trim().min(1).max(700) })).min(1).max(3),
  nextMove: z.string().trim().min(1).max(500),
  mastery: unit,
});
export type GradeAgentOutput = z.infer<typeof GradeAgentSchema>;

/** The learner's exercise answer. */
export const ExerciseAnswerSchema = z.string().trim().min(20).max(4000);
export const StepIdSchema = z.string().trim().min(1).max(100);
