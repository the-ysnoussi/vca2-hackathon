/**
 * In-memory implementation of the wave 2.2 store methods (feed interactions, personal lessons, attempts,
 * curriculum proposals). Not seed data: kept apart from the seed state, on globalThis like it.
 */
import type { CurriculumProposal, FeedInteraction, LessonAttempt, LessonPlan } from "../types";
import type { DataStore } from "./store";

interface ExtraState {
  interactions: FeedInteraction[];
  follows: { userId: string; sourceId: string }[];
  lessons: LessonPlan[];
  attempts: LessonAttempt[];
  proposals: CurriculumProposal[];
}

const g = globalThis as unknown as { __vcaMockExtra?: ExtraState };
const extra = (): ExtraState =>
  (g.__vcaMockExtra ??= { interactions: [], follows: [], lessons: [], attempts: [], proposals: [] });

const copy = <T>(value: T): T => structuredClone(value);
const newId = (prefix: string): string => `${prefix}-${crypto.randomUUID()}`;
const newestFirst = (a: { createdAt: string }, b: { createdAt: string }) => b.createdAt.localeCompare(a.createdAt);

type ExtraMethods = Pick<
  DataStore,
  | "listFeedInteractions"
  | "setFeedInteraction"
  | "countStars"
  | "listFollowedSources"
  | "setSourceFollow"
  | "getGeneratedLesson"
  | "saveGeneratedLesson"
  | "listAttempts"
  | "addAttempt"
  | "listProposals"
  | "getProposal"
  | "createProposal"
  | "updateProposal"
>;

export const mockExtraMethods: ExtraMethods = {
  async listFeedInteractions(userId) {
    return copy(extra().interactions.filter((i) => i.userId === userId));
  },
  async setFeedInteraction(userId, feedItemId, patch) {
    const s = extra();
    let row = s.interactions.find((i) => i.userId === userId && i.feedItemId === feedItemId);
    if (!row) {
      row = { userId, feedItemId, starred: false, saved: false, updatedAt: "" };
      s.interactions.push(row);
    }
    if (patch.starred !== undefined) row.starred = patch.starred;
    if (patch.saved !== undefined) row.saved = patch.saved;
    row.updatedAt = new Date().toISOString();
    return copy(row);
  },
  async countStars(feedItemIds, userIds) {
    const items = new Set(feedItemIds);
    const users = new Set(userIds);
    const counts: Record<string, number> = {};
    for (const i of extra().interactions) {
      if (i.starred && items.has(i.feedItemId) && users.has(i.userId)) counts[i.feedItemId] = (counts[i.feedItemId] ?? 0) + 1;
    }
    return counts;
  },
  async listFollowedSources(userId) {
    return extra()
      .follows.filter((f) => f.userId === userId)
      .map((f) => f.sourceId);
  },
  async setSourceFollow(userId, sourceId, follow) {
    const s = extra();
    s.follows = s.follows.filter((f) => !(f.userId === userId && f.sourceId === sourceId));
    if (follow) s.follows.push({ userId, sourceId });
  },

  async getGeneratedLesson(userId, stepId) {
    const found = extra().lessons.find((l) => l.userId === userId && l.stepId === stepId);
    return found ? copy(found) : null;
  },
  async saveGeneratedLesson(plan) {
    const s = extra();
    s.lessons = s.lessons.filter((l) => !(l.userId === plan.userId && l.stepId === plan.stepId));
    s.lessons.push(copy(plan));
    return copy(plan);
  },
  async listAttempts(userId, stepId) {
    return copy(
      extra()
        .attempts.filter((a) => a.userId === userId && (stepId === undefined || a.stepId === stepId))
        .sort(newestFirst),
    );
  },
  async addAttempt(attempt) {
    const row: LessonAttempt = { ...copy(attempt), id: newId("attempt"), createdAt: new Date().toISOString() };
    extra().attempts.push(row);
    return copy(row);
  },

  async listProposals(opts) {
    return copy(
      extra()
        .proposals.filter((p) => (!opts?.fieldId || p.fieldId === opts.fieldId) && (!opts?.status || p.status === opts.status))
        .sort(newestFirst),
    );
  },
  async getProposal(id) {
    const found = extra().proposals.find((p) => p.id === id);
    return found ? copy(found) : null;
  },
  async createProposal(p) {
    const row: CurriculumProposal = {
      ...copy(p),
      id: newId("proposal"),
      createdAt: new Date().toISOString(),
      status: "pending",
      decidedBy: null,
      decidedAt: null,
      createdStepId: null,
    };
    extra().proposals.push(row);
    return copy(row);
  },
  async updateProposal(id, patch) {
    const row = extra().proposals.find((p) => p.id === id);
    if (!row) throw new Error(`proposal not found: ${id}`);
    Object.assign(row, patch);
    return copy(row);
  },
};
