/**
 * Lesson v2 (contract, signatures). D1 implements generation (planLesson, answerOpening); D3 implements grading,
 * events, statuses and mastery (getLessonSession, recordWork, answerCheck, submitFinal, resetMyLesson).
 * Access for every function: an employee on a step of their own field that is not locked (admin allowed with forUserId).
 * Pre-generated sessions (app/src/data/lessons/sessions.json: { maps, teachings }) are served when nothing is cached.
 */
import "server-only";
import * as generate from "./lesson-v2-generate";
import * as session from "./lesson-v2-session";
import type { LessonAttempt, LessonMap, LessonSessionView, Session, StationTeaching } from "../types";

export interface LessonTarget {
  /** admin only: act on this employee's lesson */
  forUserId?: string;
}

/** The session view, or null when no map exists yet (the page then offers « Préparer ma leçon »). */
export async function getLessonSession(stepId: string, actor: Session, target?: LessonTarget): Promise<LessonSessionView | null> {
  return session.getLessonSession(stepId, actor, target);
}

/** lesson-planner → LessonMap (cached; regenerate replaces it and resets the lesson's events). */
export async function planLesson(stepId: string, actor: Session, opts?: LessonTarget & { regenerate?: boolean }): Promise<LessonMap> {
  return generate.planLessonImpl(stepId, actor, opts);
}

/** Records the opening answer, returns the station's teaching for that answer (cache → pre-generated → station-teacher). */
export async function answerOpening(stepId: string, stationId: string, optionId: string, actor: Session): Promise<StationTeaching> {
  return generate.answerOpeningImpl(stepId, stationId, optionId, actor);
}

/** The work object was completed on the stage; `correct` is computed by the client from the object's own key and re-checked here. */
export async function recordWork(
  stepId: string,
  stationId: string,
  result: { selection: string[] },
  actor: Session,
): Promise<{ correct: boolean; detail: string }> {
  return session.recordWork(stepId, stationId, result, actor);
}

/** Grades the check by code; a pass moves the map. */
export async function answerCheck(
  stepId: string,
  stationId: string,
  optionId: string,
  actor: Session,
): Promise<{ passed: boolean; explanation: string; repair: string | null }> {
  return session.answerCheck(stepId, stationId, optionId, actor);
}

/** The final exercise (available once every station is passed), graded by the grader agent; updates mastery. */
export async function submitFinal(stepId: string, answer: string, actor: Session): Promise<LessonAttempt> {
  return session.submitFinal(stepId, answer, actor);
}

/** « Recommencer la leçon »: clears map, teachings and events (pre-generated content stays). */
export async function resetMyLesson(stepId: string, actor: Session): Promise<void> {
  return session.resetMyLesson(stepId, actor);
}
