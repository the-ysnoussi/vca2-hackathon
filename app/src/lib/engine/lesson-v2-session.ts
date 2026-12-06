/**
 * Lesson v2, the session side: the view the screen needs, grading by code, events, mastery.
 * Statuses are always derived from events, never declared by the AI. Run scripts with `--conditions=react-server`.
 */
import "server-only";
import { z } from "zod";
import { runJsonAgent } from "../agents/run";
import { getStore } from "../data";
import sessions from "../../data/lessons/sessions.json";
import type {
  LessonAttempt,
  LessonEvent,
  LessonMap,
  LessonSessionView,
  LessonStation,
  Session,
  StationStatus,
  StationTeaching,
  WorkObject,
} from "../types";
import { EngineError, setStepProgress } from "./index";
import { ExerciseAnswerSchema, GradeAgentSchema, StepIdSchema, type GradeAgentOutput } from "./lesson-schemas";
import { accessibleStep, asAiUnavailable, gradingContext, learnerIdFor, normalizeGrade, recordMastery } from "./lessons";

export interface SessionTarget {
  forUserId?: string;
}

const SelectionSchema = z.array(z.string().trim().min(1).max(100)).max(60);
const IdSchema = z.string().trim().min(1).max(100);

// ---------- Pure helpers ----------

/** depth = 1 + max depth of requires (a station without requirements is depth 1). */
export function stationDepths(map: Pick<LessonMap, "stations">): Record<string, number> {
  const byId = new Map(map.stations.map((s) => [s.id, s]));
  const depths: Record<string, number> = {};
  const visiting = new Set<string>();
  const depthOf = (station: LessonStation): number => {
    const known = depths[station.id];
    if (known !== undefined) return known;
    if (visiting.has(station.id)) return 1; // a cycle is invalid input; don't loop
    visiting.add(station.id);
    let max = 0;
    for (const requiredId of station.requires) {
      const required = byId.get(requiredId);
      if (required) max = Math.max(max, depthOf(required));
    }
    visiting.delete(station.id);
    depths[station.id] = max + 1;
    return depths[station.id];
  };
  for (const station of map.stations) depthOf(station);
  return depths;
}

/** passed = has a check_passed event; current = first station (map order) not passed whose requires are all passed. */
export function deriveStatuses(
  map: Pick<LessonMap, "stations">,
  events: Pick<LessonEvent, "type" | "stationId">[],
): { statuses: Record<string, StationStatus>; currentStationId: string | null } {
  const passed = new Set(events.filter((e) => e.type === "check_passed" && e.stationId).map((e) => e.stationId as string));
  const statuses: Record<string, StationStatus> = {};
  let currentStationId: string | null = null;
  for (const station of map.stations) {
    if (passed.has(station.id)) {
      statuses[station.id] = "passed";
    } else if (currentStationId === null && station.requires.every((id) => passed.has(id))) {
      statuses[station.id] = "current";
      currentStationId = station.id;
    } else {
      statuses[station.id] = "upcoming";
    }
  }
  return { statuses, currentStationId };
}

/** Grades the learner's selection against the work object's own key. */
export function gradeWork(workObject: WorkObject, selection: string[]): { correct: boolean; detail: string } {
  switch (workObject.kind) {
    case "flag": {
      const flawed = workObject.sentences.filter((s) => s.flawed);
      const missed = flawed.filter((s) => !selection.includes(s.id));
      const wrong = workObject.sentences.filter((s) => !s.flawed && selection.includes(s.id));
      const correct = missed.length === 0 && wrong.length === 0;
      if (correct) return { correct, detail: "Tu as repéré toutes les phrases qui posent problème, et seulement celles-là." };
      const parts: string[] = [];
      if (missed.length) parts.push(`${missed.length === 1 ? "Une phrase à problème t'a échappé" : `${missed.length} phrases à problème t'ont échappé`}.`);
      if (wrong.length) parts.push(`${wrong.length === 1 ? "Une phrase que tu as signalée est correcte" : `${wrong.length} phrases que tu as signalées sont correctes`}.`);
      return { correct, detail: parts.join(" ") };
    }
    case "compare": {
      const correct = selection.length === 1 && selection[0] === workObject.better;
      return { correct, detail: correct ? `Oui. ${workObject.why}` : `Pas tout à fait. ${workObject.why}` };
    }
    case "order": {
      const expected = workObject.items.map((i) => i.id);
      const correct = selection.length === expected.length && expected.every((id, i) => selection[i] === id);
      return { correct, detail: correct ? `Bon ordre. ${workObject.explanation}` : `Pas dans le bon ordre. ${workObject.explanation}` };
    }
    case "ai-answer": {
      const cited = workObject.variants.find((v) => v.cited);
      const correct = selection.length === 1 && cited?.id === selection[0];
      return { correct, detail: correct ? `Oui, c'est ce texte qu'un assistant citerait. ${workObject.why}` : `Ce n'est pas celui-là. ${workObject.why}` };
    }
  }
}

// ---------- Store helpers ----------

function bundledSessions(): { maps: LessonMap[]; teachings: StationTeaching[] } {
  return sessions as unknown as { maps: LessonMap[]; teachings: StationTeaching[] };
}

/** The user's map from the store, else the pre-generated one (copied into the store on first read). */
async function loadMap(userId: string, stepId: string): Promise<LessonMap | null> {
  const store = getStore();
  const cached = await store.getLessonMap(userId, stepId);
  if (cached) return cached;
  const bundled = bundledSessions().maps.find((m) => m.userId === userId && m.stepId === stepId);
  return bundled ? store.saveLessonMap({ ...bundled }) : null;
}

async function loadTeaching(userId: string, stepId: string, stationId: string, optionId: string): Promise<StationTeaching | null> {
  const cached = await getStore().getStationTeaching(userId, stepId, stationId, optionId);
  if (cached) return cached;
  return (
    bundledSessions().teachings.find(
      (t) => t.userId === userId && t.stepId === stepId && t.stationId === stationId && t.openingOptionId === optionId,
    ) ?? null
  );
}

/** The last opening answer per station (events come oldest first). */
function openingAnswersOf(events: LessonEvent[]): Record<string, string> {
  const answers: Record<string, string> = {};
  for (const e of events) {
    if (e.type === "opening_answered" && e.stationId && typeof e.data.optionId === "string") answers[e.stationId] = e.data.optionId;
  }
  return answers;
}

interface StationContext {
  userId: string;
  stepId: string;
  map: LessonMap;
  station: LessonStation;
  teaching: StationTeaching;
}

/** Access + map + station + the teaching for the learner's opening answer; throws when any is missing. */
async function stationContext(stepId: string, stationId: string, actor: Session): Promise<StationContext> {
  const step = StepIdSchema.safeParse(stepId);
  const sid = IdSchema.safeParse(stationId);
  if (!step.success || !sid.success) throw new EngineError("invalid", "Invalid ids");
  if (actor.access !== "employee") throw new EngineError("forbidden", "Only employees work through a lesson");
  const userId = actor.userId;
  await accessibleStep(step.data, userId);
  const map = await loadMap(userId, step.data);
  if (!map) throw new EngineError("not_found", "No lesson map for this step yet");
  const station = map.stations.find((s) => s.id === sid.data);
  if (!station) throw new EngineError("not_found", "Unknown station");
  const events = await getStore().listLessonEvents(userId, step.data);
  const optionId = openingAnswersOf(events)[station.id];
  if (!optionId) throw new EngineError("invalid", "The opening question was not answered");
  const teaching = await loadTeaching(userId, step.data, station.id, optionId);
  if (!teaching) throw new EngineError("not_found", "No teaching for this station yet");
  return { userId, stepId: step.data, map, station, teaching };
}

// ---------- Reads ----------

export async function getLessonSession(stepId: string, actor: Session, target?: SessionTarget): Promise<LessonSessionView | null> {
  const id = StepIdSchema.safeParse(stepId);
  if (!id.success) throw new EngineError("invalid", "Invalid step id");
  const userId = learnerIdFor(actor, target?.forUserId);
  await accessibleStep(id.data, userId);

  const map = await loadMap(userId, id.data);
  if (!map) return null;
  const store = getStore();
  const [events, attempts] = await Promise.all([store.listLessonEvents(userId, id.data), store.listAttempts(userId, id.data)]);

  const { statuses, currentStationId } = deriveStatuses(map, events);
  const openingAnswers = openingAnswersOf(events);
  const teachings: Record<string, StationTeaching> = {};
  for (const [stationId, optionId] of Object.entries(openingAnswers)) {
    if (!map.stations.some((s) => s.id === stationId)) continue;
    const teaching = await loadTeaching(userId, id.data, stationId, optionId);
    if (teaching) teachings[stationId] = teaching;
  }
  const workDone = [...new Set(events.filter((e) => e.type === "work_done" && e.stationId).map((e) => e.stationId as string))];
  const passedCount = Object.values(statuses).filter((s) => s === "passed").length;

  return {
    map,
    statuses,
    currentStationId,
    teachings,
    openingAnswers,
    workDone,
    passedCount,
    allStationsPassed: passedCount === map.stations.length,
    // attempts are newest first; the ones from this lesson carry the map id
    finalAttempt: attempts.find((a) => a.lessonId === map.id) ?? null,
  };
}

// ---------- Writes ----------

export async function recordWork(
  stepId: string,
  stationId: string,
  result: { selection: string[] },
  actor: Session,
): Promise<{ correct: boolean; detail: string }> {
  const selection = SelectionSchema.safeParse(result.selection);
  if (!selection.success) throw new EngineError("invalid", "Invalid selection");
  const ctx = await stationContext(stepId, stationId, actor);
  const graded = gradeWork(ctx.teaching.workObject, selection.data);
  await getStore().addLessonEvent({
    userId: ctx.userId,
    stepId: ctx.stepId,
    stationId: ctx.station.id,
    type: "work_done",
    data: { correct: graded.correct },
  });
  return graded;
}

export async function answerCheck(
  stepId: string,
  stationId: string,
  optionId: string,
  actor: Session,
): Promise<{ passed: boolean; explanation: string; repair: string | null }> {
  const option = IdSchema.safeParse(optionId);
  if (!option.success) throw new EngineError("invalid", "Invalid option");
  const ctx = await stationContext(stepId, stationId, actor);
  const { check, repair } = ctx.teaching;
  if (!check.options.some((o) => o.id === option.data)) throw new EngineError("invalid", "Unknown option");

  const store = getStore();
  const passed = option.data === check.correctOptionId;
  const events = await store.listLessonEvents(ctx.userId, ctx.stepId);
  const alreadyPassed = events.some((e) => e.type === "check_passed" && e.stationId === ctx.station.id);
  if (!alreadyPassed) {
    await store.addLessonEvent({
      userId: ctx.userId,
      stepId: ctx.stepId,
      stationId: ctx.station.id,
      type: passed ? "check_passed" : "check_missed",
      data: { optionId: option.data },
    });
    if (passed) {
      const node = await accessibleStep(ctx.stepId, ctx.userId);
      if (node.status === "available") {
        await setStepProgress(ctx.stepId, "in_progress", actor);
      }
    }
  }
  return { passed, explanation: check.explanation, repair: passed ? null : repair };
}

export async function submitFinal(stepId: string, answer: string, actor: Session): Promise<LessonAttempt> {
  const id = StepIdSchema.safeParse(stepId);
  const text = ExerciseAnswerSchema.safeParse(answer);
  if (!id.success || !text.success) throw new EngineError("invalid", "Invalid exercise submission");
  if (actor.access !== "employee") throw new EngineError("forbidden", "Only employees hand in exercises");
  const userId = actor.userId;
  const node = await accessibleStep(id.data, userId);

  const view = await getLessonSession(id.data, actor);
  if (!view) throw new EngineError("not_found", "No lesson map for this step yet");
  if (!view.allStationsPassed) throw new EngineError("invalid", "Pass every station first");
  const { map } = view;

  let output: GradeAgentOutput;
  try {
    output = await runJsonAgent(
      "grader",
      {
        exercise: {
          instructions: map.finalExercise.instructions,
          deliverable: map.finalExercise.deliverable,
          workflowStep: map.finalExercise.workflowStep,
        },
        rubric: map.rubric,
        answer: text.data,
      },
      GradeAgentSchema,
      { contextAppendix: gradingContext() },
    );
  } catch (error) {
    throw asAiUnavailable(error);
  }

  const grade = normalizeGrade(output, map);
  const store = getStore();
  const attempt = await store.addAttempt({ userId, stepId: node.id, lessonId: map.id, answer: text.data, grade });
  await store.addLessonEvent({ userId, stepId: node.id, stationId: null, type: "final_submitted", data: { score: grade.mastery } });
  await recordMastery(node, grade.mastery, actor);
  return attempt;
}

export async function resetMyLesson(stepId: string, actor: Session): Promise<void> {
  const id = StepIdSchema.safeParse(stepId);
  if (!id.success) throw new EngineError("invalid", "Invalid step id");
  if (actor.access !== "employee") throw new EngineError("forbidden", "Only employees reset their lesson");
  await accessibleStep(id.data, actor.userId);
  await getStore().resetLesson(actor.userId, id.data);
}
