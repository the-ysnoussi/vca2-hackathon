/**
 * Personal lessons. lesson-architect builds a LessonPlan for (learner, step); grader grades the exercise.
 * Cached per (user, step); pre-generated lessons (src/data/lessons/pregenerated.json) are served when nothing is cached,
 * so the Vercel demo works without any AI key.
 */
import "server-only";
import { randomUUID } from "node:crypto";
import { modelForTier, runJsonAgent } from "../agents/run";
import { AiUnavailableError } from "../ai";
import { getStore } from "../data";
import pregenerated from "../../data/lessons/pregenerated.json";
import type { GradeResult, LessonAttempt, LessonPlan, LessonSource, RoadmapNode, RubricCriterion, Session } from "../types";
import { buildLearnerContext, type LearnerContext } from "./context";
import { EngineError, getRoadmapForUser, setStepProgress } from "./index";
import {
  ExerciseAnswerSchema,
  GradeAgentSchema,
  LessonAgentSchema,
  StepIdSchema,
  type GradeAgentOutput,
  type LessonAgentOutput,
} from "./lesson-schemas";
import { searchKb } from "../kb";

const MASTERY_THRESHOLD = 0.8;
const CRITERION_FLOOR = 0.7;
const CAPPED_MASTERY = 0.75;

export interface LessonTarget {
  /** Admin only: view or generate the lesson of this employee. */
  forUserId?: string;
}

// ---------- Access ----------

/** The learner the lesson belongs to: the employee themselves, or (admin) the chosen employee. */
export function learnerIdFor(actor: Session, forUserId?: string): string {
  if (actor.access === "employee") return actor.userId;
  if (actor.access === "admin" && forUserId) return forUserId;
  throw new EngineError("forbidden", "Only employees (or an admin for an employee) have lessons");
}

/** The step as the learner sees it; it must be in their field and available, in progress or done. */
export async function accessibleStep(stepId: string, userId: string): Promise<RoadmapNode> {
  const roadmap = await getRoadmapForUser(userId);
  if (!roadmap) throw new EngineError("forbidden", "No role assigned");
  const node = roadmap.nodes.find((n) => n.id === stepId);
  if (!node) throw new EngineError("not_found", "Unknown step for this learner");
  if (node.status === "locked") throw new EngineError("locked", "Step is locked");
  return node;
}

// ---------- Reads ----------

function pregeneratedLesson(userId: string, stepId: string): LessonPlan | null {
  const plans = pregenerated as unknown as LessonPlan[];
  return plans.find((p) => p.userId === userId && p.stepId === stepId) ?? null;
}

/** The cached or pre-generated lesson, or null. employee (own step) | admin (with forUserId). */
export async function getLesson(stepId: string, actor: Session, target?: LessonTarget): Promise<LessonPlan | null> {
  const id = StepIdSchema.safeParse(stepId);
  if (!id.success) throw new EngineError("invalid", "Invalid step id");
  const userId = learnerIdFor(actor, target?.forUserId);
  await accessibleStep(id.data, userId);
  return (await getStore().getGeneratedLesson(userId, id.data)) ?? pregeneratedLesson(userId, id.data);
}

export async function listMyAttempts(stepId: string, actor: Session): Promise<LessonAttempt[]> {
  const id = StepIdSchema.safeParse(stepId);
  if (!id.success) throw new EngineError("invalid", "Invalid step id");
  const userId = learnerIdFor(actor);
  await accessibleStep(id.data, userId);
  return getStore().listAttempts(userId, id.data);
}

// ---------- Generation ----------

const inFlight = new Map<string, Promise<LessonPlan>>();

/** Generates (or regenerates, admin only) the learner's lesson for a step that is available, in progress or done. */
export async function generateLesson(
  stepId: string,
  actor: Session,
  opts?: { regenerate?: boolean } & LessonTarget,
): Promise<LessonPlan> {
  const id = StepIdSchema.safeParse(stepId);
  if (!id.success) throw new EngineError("invalid", "Invalid step id");
  if (opts?.regenerate && actor.access !== "admin") throw new EngineError("forbidden", "Only an admin regenerates a lesson");
  const userId = learnerIdFor(actor, opts?.forUserId);
  const node = await accessibleStep(id.data, userId);

  if (!opts?.regenerate) {
    const existing = (await getStore().getGeneratedLesson(userId, node.id)) ?? pregeneratedLesson(userId, node.id);
    if (existing) return existing;
  }

  // A double click or two tabs share one generation (it takes 30 to 90 seconds).
  const key = `${userId}:${node.id}`;
  const running = inFlight.get(key);
  if (running) return running;
  const job = buildLesson(userId, node).finally(() => inFlight.delete(key));
  inFlight.set(key, job);
  return job;
}

async function buildLesson(userId: string, node: RoadmapNode): Promise<LessonPlan> {
  const context = await buildLearnerContext(userId, { stepId: node.id });
  if (!context) throw new EngineError("forbidden", "No learner context for this user");

  let output: LessonAgentOutput;
  try {
    output = await runJsonAgent(
      "lesson-architect",
      { step: { id: node.id, title: node.title, description: node.description } },
      LessonAgentSchema,
      { contextAppendix: context.text },
    );
  } catch (error) {
    throw asAiUnavailable(error);
  }

  const plan: LessonPlan = {
    id: `lesson-${randomUUID()}`,
    userId,
    stepId: node.id,
    objective: output.objective,
    companyObjective: output.companyObjective,
    whyForYou: output.whyForYou,
    sections: output.sections,
    rubric: output.rubric,
    sources: await verifiedSources(output.sources, context),
    minutes: output.minutes,
    model: modelForTier("smart"),
    generatedAt: new Date().toISOString(),
  };
  return getStore().saveGeneratedLesson(plan);
}

/** Keeps only sources that were really in the context, and takes feed URLs from the store, never from the model. */
async function verifiedSources(raw: LessonAgentOutput["sources"], context: LearnerContext): Promise<LessonSource[]> {
  const store = getStore();
  const seen = new Set<string>();
  const out: LessonSource[] = [];
  for (const source of raw) {
    const key = `${source.kind}:${source.refId}`;
    if (seen.has(key)) continue;
    if (source.kind === "kb" && context.kbDocIds.includes(source.refId)) {
      out.push({ kind: "kb", refId: source.refId, label: source.label, url: null });
      seen.add(key);
    } else if (source.kind === "feed" && context.feedItemIds.includes(source.refId)) {
      const item = await store.getFeedItem(source.refId);
      if (item) {
        out.push({ kind: "feed", refId: item.id, label: source.label, url: item.sourceUrl });
        seen.add(key);
      }
    }
  }
  return out;
}

/** Provider failures stay typed; an unusable reply is also "the AI couldn't answer" for the page. */
export function asAiUnavailable(error: unknown): Error {
  if (error instanceof AiUnavailableError || error instanceof EngineError) return error;
  console.error("[lessons] agent failed", error);
  return new AiUnavailableError("The agent did not return a usable result", { cause: error });
}

// ---------- Grading ----------

/** Grades the exercise answer against the lesson's rubric, records the attempt, updates the step's mastery. */
export async function submitExercise(stepId: string, answer: string, actor: Session): Promise<LessonAttempt> {
  const id = StepIdSchema.safeParse(stepId);
  const text = ExerciseAnswerSchema.safeParse(answer);
  if (!id.success || !text.success) throw new EngineError("invalid", "Invalid exercise submission");
  if (actor.access !== "employee") throw new EngineError("forbidden", "Only employees hand in exercises");
  const userId = actor.userId;
  const node = await accessibleStep(id.data, userId);

  const lesson = await getLesson(node.id, actor);
  if (!lesson) throw new EngineError("not_found", "No lesson for this step yet");
  const exerciseSection = lesson.sections.find((s) => s.kind === "exercise");
  if (!exerciseSection?.exercise) throw new EngineError("invalid", "This lesson has no exercise");

  let output: GradeAgentOutput;
  try {
    output = await runJsonAgent(
      "grader",
      { exercise: exerciseSection.exercise, rubric: lesson.rubric, answer: text.data },
      GradeAgentSchema,
      { contextAppendix: gradingContext() },
    );
  } catch (error) {
    throw asAiUnavailable(error);
  }

  const grade = normalizeGrade(output, lesson);
  const attempt = await getStore().addAttempt({ userId, stepId: node.id, lessonId: lesson.id, answer: text.data, grade });
  await recordMastery(node, grade.mastery, actor);
  return attempt;
}

/** Brand voice + AI policy passages: what the grader holds the answer to. */
export function gradingContext(): string {
  const hits = [...searchKb("charte éditoriale ton voix chiffres clients", { departments: ["marketing"], k: 3 }), ...searchKb("politique usage IA", { departments: ["marketing"], k: 3 })];
  const seen = new Set<string>();
  const parts: string[] = [];
  for (const hit of hits) {
    const key = `${hit.docId}#${hit.section}`;
    if (seen.has(key)) continue;
    seen.add(key);
    parts.push(`### ${hit.docTitle} : ${hit.section} (id: ${hit.docId})\n${hit.text}`);
  }
  return parts.join("\n\n");
}

/** One score per rubric criterion, in rubric order; mastery capped unless every criterion reaches the floor. */
export function normalizeGrade(output: GradeAgentOutput, lesson: { rubric: RubricCriterion[] }): GradeResult {
  const byId = new Map(output.scores.map((s) => [s.criterionId, s]));
  const scores = lesson.rubric.map((criterion) => {
    const found = byId.get(criterion.id);
    return found ?? { criterionId: criterion.id, score: 0, comment: "Ce critère n'a pas pu être évalué." };
  });
  const overall = Math.round((scores.reduce((sum, s) => sum + s.score, 0) / scores.length) * 100) / 100;
  const allSolid = scores.every((s) => s.score >= CRITERION_FLOOR);
  const mastery = allSolid ? output.mastery : Math.min(output.mastery, CAPPED_MASTERY);
  return { overall, scores, strengths: output.strengths, fixes: output.fixes, nextMove: output.nextMove, mastery };
}

/** mastery ≥ 0.8 completes the step; otherwise it is in progress. A done step is never downgraded. */
export async function recordMastery(node: RoadmapNode, mastery: number, actor: Session): Promise<void> {
  const wantedDone = mastery >= MASTERY_THRESHOLD;
  if (node.status !== "done" || wantedDone) {
    await setStepProgress(node.id, wantedDone ? "done" : "in_progress", actor);
  }
  const store = getStore();
  const current = (await store.listProgress(actor.userId)).find((p) => p.stepId === node.id);
  if (!current) return;
  const score = node.status === "done" ? Math.max(current.score, mastery) : mastery;
  if (score !== current.score) await store.upsertProgress({ ...current, score });
}
