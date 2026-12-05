/**
 * Lesson v2 (contract, signatures). D1 implements generation (planLesson, answerOpening); D3 implements grading,
 * events, statuses and mastery (getLessonSession, recordWork, answerCheck, submitFinal, resetMyLesson).
 * Access for every function: an employee on a step of their own field that is not locked (admin allowed with forUserId).
 * Pre-generated sessions (app/src/data/lessons/sessions.json: { maps, teachings }) are served when nothing is cached.
 */
import "server-only";
import type { LessonAttempt, LessonMap, LessonSessionView, Session, StationTeaching } from "../types";

export interface LessonTarget {
  /** admin only: act on this employee's lesson */
  forUserId?: string;
}

const todo = (who: string, what: string): never => {
  throw new Error(`not implemented: ${who} (${what})`);
};

/** The session view, or null when no map exists yet (the page then offers « Préparer ma leçon »). */
export async function getLessonSession(stepId: string, actor: Session, target?: LessonTarget): Promise<LessonSessionView | null> {
  void stepId; void actor; void target;
  return todo("D3", "getLessonSession");
}

/** lesson-planner → LessonMap (cached; regenerate replaces it and resets the lesson's events). */
export async function planLesson(stepId: string, actor: Session, opts?: LessonTarget & { regenerate?: boolean }): Promise<LessonMap> {
  void stepId; void actor; void opts;
  return todo("D1", "planLesson");
}

/** Records the opening answer, returns the station's teaching for that answer (cache → pre-generated → station-teacher). */
export async function answerOpening(stepId: string, stationId: string, optionId: string, actor: Session): Promise<StationTeaching> {
  void stepId; void stationId; void optionId; void actor;
  return todo("D1", "answerOpening");
}

/** The work object was completed on the stage; `correct` is computed by the client from the object's own key and re-checked here. */
export async function recordWork(
  stepId: string,
  stationId: string,
  result: { selection: string[] },
  actor: Session,
): Promise<{ correct: boolean; detail: string }> {
  void stepId; void stationId; void result; void actor;
  return todo("D3", "recordWork");
}

/** Grades the check by code; a pass moves the map. */
export async function answerCheck(
  stepId: string,
  stationId: string,
  optionId: string,
  actor: Session,
): Promise<{ passed: boolean; explanation: string; repair: string | null }> {
  void stepId; void stationId; void optionId; void actor;
  return todo("D3", "answerCheck");
}

/** The final exercise (available once every station is passed), graded by the grader agent; updates mastery. */
export async function submitFinal(stepId: string, answer: string, actor: Session): Promise<LessonAttempt> {
  void stepId; void answer; void actor;
  return todo("D3", "submitFinal");
}

/** « Recommencer la leçon »: clears map, teachings and events (pre-generated content stays). */
export async function resetMyLesson(stepId: string, actor: Session): Promise<void> {
  void stepId; void actor;
  return todo("D3", "resetMyLesson");
}
