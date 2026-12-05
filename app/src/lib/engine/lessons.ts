/**
 * Personal lessons (contract, wave 2.2 signatures). C5 implements it.
 * lesson-architect builds a LessonPlan for (learner, step); grader grades the exercise. Cached per (user, step);
 * pre-generated lessons (app/src/data/lessons/pregenerated.json) are served when nothing is cached.
 */
import "server-only";
import type { LessonAttempt, LessonPlan, Session } from "../types";

/** The cached or pre-generated lesson, or null. employee (own step) | admin. */
export async function getLesson(stepId: string, actor: Session): Promise<LessonPlan | null> {
  void stepId;
  void actor;
  throw new Error("not implemented: C5 (getLesson)");
}

/** Generates (or regenerates) the learner's lesson for a step of their field that is available, in progress or done. */
export async function generateLesson(stepId: string, actor: Session, opts?: { regenerate?: boolean }): Promise<LessonPlan> {
  void stepId;
  void actor;
  void opts;
  throw new Error("not implemented: C5 (generateLesson)");
}

/** Grades the exercise answer against the lesson's rubric, records the attempt, updates the step's mastery. */
export async function submitExercise(stepId: string, answer: string, actor: Session): Promise<LessonAttempt> {
  void stepId;
  void answer;
  void actor;
  throw new Error("not implemented: C5 (submitExercise)");
}

export async function listMyAttempts(stepId: string, actor: Session): Promise<LessonAttempt[]> {
  void stepId;
  void actor;
  throw new Error("not implemented: C5 (listMyAttempts)");
}
