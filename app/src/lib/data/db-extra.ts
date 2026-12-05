/**
 * Postgres implementation of the wave 2.2 store methods (feed interactions, personal lessons, attempts,
 * curriculum proposals). Rows → domain types in one place per entity.
 */
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import type { Db } from "../db/client";
import { curriculumProposals, feedInteractions, generatedLessons, lessonAttempts, sourceFollows } from "../db/schema";
import type { CurriculumProposal, FeedInteraction, LessonAttempt, LessonPlan } from "../types";
import type { DataStore } from "./store";

const iso = (d: Date) => d.toISOString();
const newId = (prefix: string) => `${prefix}-${crypto.randomUUID()}`;

const toInteraction = (r: typeof feedInteractions.$inferSelect): FeedInteraction => ({
  userId: r.userId,
  feedItemId: r.feedItemId,
  starred: r.starred,
  saved: r.saved,
  updatedAt: iso(r.updatedAt),
});

const toLesson = (r: typeof generatedLessons.$inferSelect): LessonPlan => ({
  id: r.id,
  userId: r.userId,
  stepId: r.stepId,
  objective: r.objective,
  companyObjective: r.companyObjective,
  whyForYou: r.whyForYou,
  sections: r.sections,
  rubric: r.rubric,
  sources: r.sources,
  minutes: r.minutes,
  model: r.model,
  generatedAt: iso(r.generatedAt),
});

const toAttempt = (r: typeof lessonAttempts.$inferSelect): LessonAttempt => ({
  id: r.id,
  userId: r.userId,
  stepId: r.stepId,
  lessonId: r.lessonId,
  answer: r.answer,
  grade: r.grade ?? null,
  createdAt: iso(r.createdAt),
});

const toProposal = (r: typeof curriculumProposals.$inferSelect): CurriculumProposal => ({
  id: r.id,
  fieldId: r.fieldId,
  title: r.title,
  description: r.description,
  parentIds: r.parentIds,
  feedItemIds: r.feedItemIds,
  whyNow: r.whyNow,
  status: r.status,
  createdAt: iso(r.createdAt),
  decidedBy: r.decidedBy,
  decidedAt: r.decidedAt ? iso(r.decidedAt) : null,
  createdStepId: r.createdStepId,
});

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

export function createDbExtraMethods(db: Db): ExtraMethods {
  return {
    async listFeedInteractions(userId) {
      const rows = await db.select().from(feedInteractions).where(eq(feedInteractions.userId, userId));
      return rows.map(toInteraction);
    },
    async setFeedInteraction(userId, feedItemId, patch) {
      const set = {
        ...(patch.starred !== undefined ? { starred: patch.starred } : {}),
        ...(patch.saved !== undefined ? { saved: patch.saved } : {}),
        updatedAt: new Date(),
      };
      const [row] = await db
        .insert(feedInteractions)
        .values({ userId, feedItemId, starred: patch.starred ?? false, saved: patch.saved ?? false })
        .onConflictDoUpdate({ target: [feedInteractions.userId, feedInteractions.feedItemId], set })
        .returning();
      return toInteraction(row);
    },
    async countStars(feedItemIds, userIds) {
      if (feedItemIds.length === 0 || userIds.length === 0) return {};
      const rows = await db
        .select({ id: feedInteractions.feedItemId, n: sql<number>`count(*)::int` })
        .from(feedInteractions)
        .where(
          and(
            eq(feedInteractions.starred, true),
            inArray(feedInteractions.feedItemId, feedItemIds),
            inArray(feedInteractions.userId, userIds),
          ),
        )
        .groupBy(feedInteractions.feedItemId);
      return Object.fromEntries(rows.map((r) => [r.id, r.n]));
    },
    async listFollowedSources(userId) {
      const rows = await db.select().from(sourceFollows).where(eq(sourceFollows.userId, userId));
      return rows.map((r) => r.sourceId);
    },
    async setSourceFollow(userId, sourceId, follow) {
      if (follow) {
        await db.insert(sourceFollows).values({ userId, sourceId }).onConflictDoNothing();
      } else {
        await db.delete(sourceFollows).where(and(eq(sourceFollows.userId, userId), eq(sourceFollows.sourceId, sourceId)));
      }
    },

    async getGeneratedLesson(userId, stepId) {
      const [row] = await db
        .select()
        .from(generatedLessons)
        .where(and(eq(generatedLessons.userId, userId), eq(generatedLessons.stepId, stepId)))
        .limit(1);
      return row ? toLesson(row) : null;
    },
    async saveGeneratedLesson(plan) {
      const values = {
        id: plan.id,
        userId: plan.userId,
        stepId: plan.stepId,
        objective: plan.objective,
        companyObjective: plan.companyObjective,
        whyForYou: plan.whyForYou,
        sections: plan.sections,
        rubric: plan.rubric,
        sources: plan.sources,
        minutes: plan.minutes,
        model: plan.model,
        generatedAt: new Date(plan.generatedAt),
      };
      const [row] = await db
        .insert(generatedLessons)
        .values(values)
        .onConflictDoUpdate({ target: [generatedLessons.userId, generatedLessons.stepId], set: values })
        .returning();
      return toLesson(row);
    },
    async listAttempts(userId, stepId) {
      const where =
        stepId === undefined
          ? eq(lessonAttempts.userId, userId)
          : and(eq(lessonAttempts.userId, userId), eq(lessonAttempts.stepId, stepId));
      const rows = await db.select().from(lessonAttempts).where(where).orderBy(desc(lessonAttempts.createdAt));
      return rows.map(toAttempt);
    },
    async addAttempt(attempt) {
      const [row] = await db
        .insert(lessonAttempts)
        .values({ ...attempt, id: newId("attempt") })
        .returning();
      return toAttempt(row);
    },

    async listProposals(opts) {
      const conditions = [
        ...(opts?.fieldId ? [eq(curriculumProposals.fieldId, opts.fieldId)] : []),
        ...(opts?.status ? [eq(curriculumProposals.status, opts.status)] : []),
      ];
      const rows = await db
        .select()
        .from(curriculumProposals)
        .where(conditions.length ? and(...conditions) : undefined)
        .orderBy(desc(curriculumProposals.createdAt));
      return rows.map(toProposal);
    },
    async getProposal(id) {
      const [row] = await db.select().from(curriculumProposals).where(eq(curriculumProposals.id, id)).limit(1);
      return row ? toProposal(row) : null;
    },
    async createProposal(p) {
      const [row] = await db
        .insert(curriculumProposals)
        .values({ ...p, id: newId("proposal") })
        .returning();
      return toProposal(row);
    },
    async updateProposal(id, patch) {
      const [row] = await db
        .update(curriculumProposals)
        .set({
          ...(patch.status !== undefined ? { status: patch.status } : {}),
          ...(patch.decidedBy !== undefined ? { decidedBy: patch.decidedBy } : {}),
          ...(patch.decidedAt !== undefined ? { decidedAt: patch.decidedAt ? new Date(patch.decidedAt) : null } : {}),
          ...(patch.createdStepId !== undefined ? { createdStepId: patch.createdStepId } : {}),
        })
        .where(eq(curriculumProposals.id, id))
        .returning();
      if (!row) throw new Error(`proposal not found: ${id}`);
      return toProposal(row);
    },
  };
}
