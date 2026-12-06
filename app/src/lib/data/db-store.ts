/**
 * Postgres implementation of DataStore (Drizzle). Reads and writes rows only:
 * business rules live in lib/engine. Rows are mapped to the domain types in one
 * place per entity (toX), with dates as ISO strings.
 */
import { asc, count, desc, eq, inArray } from "drizzle-orm";
import type { Db } from "../db/client";
import {
  companies,
  companyRoles,
  feedItems,
  fields,
  lessons,
  progress,
  roadmapSteps,
  stepParents,
  surveyResponses,
  tutorMessages,
  users,
} from "../db/schema";
import type {
  Company,
  CompanyRole,
  FeedItem,
  Field,
  Lesson,
  Progress,
  RoadmapStep,
  SurveyResponse,
  TutorMessage,
  User,
} from "../types";
import { createDbExtraMethods } from "./db-extra";
import { createDbLessonV2Methods } from "./lesson-v2-db";
import type { DataStore, NewFeedItemRow, NewRoadmapStepRow } from "./store";

type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];

const iso = (d: Date) => d.toISOString();
const isoOrNull = (d: Date | null) => (d ? d.toISOString() : null);
const newId = (prefix: string) => `${prefix}-${crypto.randomUUID()}`;

// ---------- Row → domain mappers ----------

const toCompany = (r: typeof companies.$inferSelect): Company => ({
  id: r.id,
  name: r.name,
  sector: r.sector,
  objectives: r.objectives,
  stack: r.stack,
  workflows: r.workflows,
  aiProviderLabel: r.aiProviderLabel,
});

const toField = (r: typeof fields.$inferSelect): Field => ({
  id: r.id,
  name: r.name,
  family: r.family,
});

const toRole = (r: typeof companyRoles.$inferSelect): CompanyRole => ({
  id: r.id,
  companyId: r.companyId,
  fieldId: r.fieldId,
  title: r.title,
  family: r.family,
  card: { title: r.cardTitle, imageKey: r.cardImageKey },
  workflowIds: r.workflowIds,
  tools: r.tools,
});

const toUser = (r: typeof users.$inferSelect): User => ({
  id: r.id,
  name: r.name,
  email: r.email,
  access: r.access,
  companyId: r.companyId,
  roleId: r.roleId,
  createdAt: iso(r.createdAt),
});

const toSurvey = (r: typeof surveyResponses.$inferSelect): SurveyResponse => ({
  userId: r.userId,
  answers: r.answers,
  completedAt: iso(r.completedAt),
});

const toFeedItem = (r: typeof feedItems.$inferSelect): FeedItem => ({
  id: r.id,
  fieldId: r.fieldId,
  kind: r.kind,
  title: r.title,
  summary: r.summary,
  body: r.body,
  sourceUrl: r.sourceUrl,
  sourceName: r.sourceName,
  tags: r.tags,
  publishedAt: iso(r.publishedAt),
  stepId: r.stepId,
  publishedBy: r.publishedBy,
  sourceId: r.sourceId,
});

const toStep = (r: typeof roadmapSteps.$inferSelect, parentIds: string[]): RoadmapStep => ({
  id: r.id,
  fieldId: r.fieldId,
  title: r.title,
  description: r.description,
  parentIds,
  depth: r.depth,
  availableFrom: iso(r.availableFrom),
  createdAt: iso(r.createdAt),
});

const toLesson = (r: typeof lessons.$inferSelect): Lesson => ({
  id: r.id,
  stepId: r.stepId,
  kind: r.kind,
  title: r.title,
  content: r.content,
  minutes: r.minutes,
  position: r.position,
});

const toProgress = (r: typeof progress.$inferSelect): Progress => ({
  userId: r.userId,
  stepId: r.stepId,
  status: r.status,
  score: r.score,
  startedAt: iso(r.startedAt),
  completedAt: isoOrNull(r.completedAt),
});

const toTutorMessage = (r: typeof tutorMessages.$inferSelect): TutorMessage => ({
  id: r.id,
  userId: r.userId,
  role: r.role,
  content: r.content,
  createdAt: iso(r.createdAt),
});

// ---------- Shared write helpers (take a transaction) ----------

/** Inserts a step and its parent edges; returns the domain step. */
async function insertStep(tx: Tx, step: NewRoadmapStepRow): Promise<RoadmapStep> {
  const parentIds = [...new Set(step.parentIds)];
  const [row] = await tx
    .insert(roadmapSteps)
    .values({
      id: step.id ?? newId("step"),
      fieldId: step.fieldId,
      title: step.title,
      description: step.description,
      depth: step.depth,
      availableFrom: new Date(step.availableFrom),
    })
    .returning();
  if (parentIds.length > 0) {
    await tx.insert(stepParents).values(parentIds.map((parentId) => ({ stepId: row.id, parentId })));
  }
  return toStep(row, parentIds);
}

/** Groups step_parents rows by step id. */
function groupParents(edges: { stepId: string; parentId: string }[]): Map<string, string[]> {
  const byStep = new Map<string, string[]>();
  for (const e of edges) {
    const list = byStep.get(e.stepId);
    if (list) list.push(e.parentId);
    else byStep.set(e.stepId, [e.parentId]);
  }
  return byStep;
}

// ---------- The store ----------

export function createDbStore(db: Db): DataStore {
  async function stepsFromRows(rows: (typeof roadmapSteps.$inferSelect)[]): Promise<RoadmapStep[]> {
    if (rows.length === 0) return [];
    const edges = await db
      .select()
      .from(stepParents)
      .where(inArray(stepParents.stepId, rows.map((r) => r.id)));
    const parents = groupParents(edges);
    return rows.map((r) => toStep(r, parents.get(r.id) ?? []));
  }

  return {
    kind: "db",
    ...createDbLessonV2Methods(db),
    ...createDbExtraMethods(db),

    // Companies
    async listCompanies() {
      const rows = await db.select().from(companies).orderBy(asc(companies.name));
      return rows.map(toCompany);
    },
    async getCompany(companyId) {
      const [row] = await db.select().from(companies).where(eq(companies.id, companyId)).limit(1);
      return row ? toCompany(row) : null;
    },
    async updateCompanySetup(input) {
      const [row] = await db
        .update(companies)
        .set({
          objectives: input.objectives,
          stack: input.stack,
          workflows: input.workflows,
          ...(input.aiProviderLabel !== undefined ? { aiProviderLabel: input.aiProviderLabel } : {}),
        })
        .where(eq(companies.id, input.companyId))
        .returning();
      if (!row) throw new Error(`company not found: ${input.companyId}`);
      return toCompany(row);
    },

    // Fields and roles
    async listFields() {
      const rows = await db.select().from(fields).orderBy(asc(fields.name));
      return rows.map(toField);
    },
    async getField(fieldId) {
      const [row] = await db.select().from(fields).where(eq(fields.id, fieldId)).limit(1);
      return row ? toField(row) : null;
    },
    async listRoles(companyId) {
      const rows = await db
        .select()
        .from(companyRoles)
        .where(eq(companyRoles.companyId, companyId))
        .orderBy(asc(companyRoles.title));
      return rows.map(toRole);
    },
    async getRole(roleId) {
      const [row] = await db.select().from(companyRoles).where(eq(companyRoles.id, roleId)).limit(1);
      return row ? toRole(row) : null;
    },

    // Users
    async listUsers() {
      const rows = await db.select().from(users).orderBy(asc(users.name));
      return rows.map(toUser);
    },
    async listUsersByCompany(companyId) {
      const rows = await db.select().from(users).where(eq(users.companyId, companyId)).orderBy(asc(users.name));
      return rows.map(toUser);
    },
    async getUser(userId) {
      const [row] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
      return row ? toUser(row) : null;
    },
    async createUser(input) {
      const [row] = await db.insert(users).values(input).returning();
      return toUser(row);
    },

    // Survey
    async getSurvey(userId) {
      const [row] = await db.select().from(surveyResponses).where(eq(surveyResponses.userId, userId)).limit(1);
      return row ? toSurvey(row) : null;
    },
    async saveSurvey(userId, answers) {
      const completedAt = new Date();
      const [row] = await db
        .insert(surveyResponses)
        .values({ userId, answers, completedAt })
        .onConflictDoUpdate({ target: surveyResponses.userId, set: { answers, completedAt } })
        .returning();
      return toSurvey(row);
    },

    // Feed
    async listFeed(fieldId, opts) {
      const query = db
        .select()
        .from(feedItems)
        .where(eq(feedItems.fieldId, fieldId))
        .orderBy(desc(feedItems.publishedAt));
      const rows = opts?.limit !== undefined ? await query.limit(opts.limit) : await query;
      return rows.map(toFeedItem);
    },
    async getFeedItem(feedItemId) {
      const [row] = await db.select().from(feedItems).where(eq(feedItems.id, feedItemId)).limit(1);
      return row ? toFeedItem(row) : null;
    },
    async createFeedItem(item: NewFeedItemRow, newStep) {
      return db.transaction(async (tx) => {
        const step = newStep ? await insertStep(tx, newStep) : null;
        const [row] = await tx
          .insert(feedItems)
          .values({
            id: item.id ?? newId("feed"),
            fieldId: item.fieldId,
            kind: item.kind,
            title: item.title,
            summary: item.summary,
            body: item.body,
            sourceUrl: item.sourceUrl,
            sourceName: item.sourceName,
            tags: item.tags,
            ...(item.publishedAt ? { publishedAt: new Date(item.publishedAt) } : {}),
            stepId: step ? step.id : item.stepId,
            publishedBy: item.publishedBy,
            sourceId: item.sourceId ?? null,
          })
          .returning();
        return { item: toFeedItem(row), step };
      });
    },

    // Roadmap
    async listSteps(fieldId) {
      const rows = await db
        .select()
        .from(roadmapSteps)
        .where(eq(roadmapSteps.fieldId, fieldId))
        .orderBy(asc(roadmapSteps.depth), asc(roadmapSteps.createdAt));
      return stepsFromRows(rows);
    },
    async getStep(stepId) {
      const [row] = await db.select().from(roadmapSteps).where(eq(roadmapSteps.id, stepId)).limit(1);
      if (!row) return null;
      const [step] = await stepsFromRows([row]);
      return step;
    },
    async createStep(step) {
      return db.transaction((tx) => insertStep(tx, step));
    },
    async listLessons(stepIds) {
      if (stepIds.length === 0) return [];
      const rows = await db
        .select()
        .from(lessons)
        .where(inArray(lessons.stepId, stepIds))
        .orderBy(asc(lessons.position));
      return rows.map(toLesson);
    },
    async createLesson(input) {
      const [row] = await db
        .insert(lessons)
        .values({
          id: newId("lesson"),
          stepId: input.stepId,
          kind: input.kind,
          title: input.title,
          content: input.content,
          minutes: input.minutes,
          ...(input.position !== undefined ? { position: input.position } : {}),
        })
        .returning();
      return toLesson(row);
    },

    // Progress
    async listProgress(userId) {
      const rows = await db.select().from(progress).where(eq(progress.userId, userId));
      return rows.map(toProgress);
    },
    async listProgressForUsers(userIds) {
      if (userIds.length === 0) return [];
      const rows = await db.select().from(progress).where(inArray(progress.userId, userIds));
      return rows.map(toProgress);
    },
    async upsertProgress(row) {
      const values = {
        userId: row.userId,
        stepId: row.stepId,
        status: row.status,
        score: row.score,
        startedAt: new Date(row.startedAt),
        completedAt: row.completedAt ? new Date(row.completedAt) : null,
      };
      const [saved] = await db
        .insert(progress)
        .values(values)
        .onConflictDoUpdate({
          target: [progress.userId, progress.stepId],
          set: {
            status: values.status,
            score: values.score,
            startedAt: values.startedAt,
            completedAt: values.completedAt,
          },
        })
        .returning();
      return toProgress(saved);
    },

    // Tutor
    async listTutorMessages(userId, opts) {
      if (opts?.limit !== undefined) {
        // Latest N, returned oldest first.
        const rows = await db
          .select()
          .from(tutorMessages)
          .where(eq(tutorMessages.userId, userId))
          .orderBy(desc(tutorMessages.createdAt))
          .limit(opts.limit);
        return rows.reverse().map(toTutorMessage);
      }
      const rows = await db
        .select()
        .from(tutorMessages)
        .where(eq(tutorMessages.userId, userId))
        .orderBy(asc(tutorMessages.createdAt));
      return rows.map(toTutorMessage);
    },
    async addTutorMessage(msg) {
      const [row] = await db
        .insert(tutorMessages)
        .values({ id: newId("msg"), userId: msg.userId, role: msg.role, content: msg.content })
        .returning();
      return toTutorMessage(row);
    },

    // Admin
    async counts() {
      const one = async (table: typeof companies | typeof users | typeof feedItems | typeof roadmapSteps | typeof lessons) => {
        const [r] = await db.select({ n: count() }).from(table);
        return Number(r?.n ?? 0);
      };
      const [c, u, f, s, l] = await Promise.all([
        one(companies),
        one(users),
        one(feedItems),
        one(roadmapSteps),
        one(lessons),
      ]);
      return { companies: c, users: u, feedItems: f, steps: s, lessons: l };
    },
  };
}
