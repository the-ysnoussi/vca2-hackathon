/**
 * Learner context builder (contract, wave 2.2 signatures). C2 implements it. Plain code, no AI.
 * Assembles, as French text sections with ids, what an agent must know to teach this learner:
 * company card + KB passages for the topic + the learner (role, tasks with time shares, workflow steps owned,
 * survey wrapped as data, level, progress, last grades) + the field (step, linked feed items, latest feed).
 */
import "server-only";

export interface LearnerTopic {
  stepId?: string;
  feedItemId?: string;
  /** free text (a tutor question) */
  query?: string;
}

export interface LearnerContext {
  userId: string;
  /** the appendix passed to runJsonAgent / the tutor (≈ 6k tokens max) */
  text: string;
  kbDocIds: string[];
  feedItemIds: string[];
  approxTokens: number;
}

/** null when the user has no role / company (not an employee). */
export async function buildLearnerContext(userId: string, topic: LearnerTopic): Promise<LearnerContext | null> {
  void userId;
  void topic;
  throw new Error("not implemented: C2 (buildLearnerContext)");
}
