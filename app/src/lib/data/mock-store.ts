/**
 * In-memory DataStore over the seed data. Used when DATABASE_URL is missing (Lane A builds on it, the demo can run on it).
 * State lives on globalThis so writes survive dev hot reloads and are shared by every request of one server process.
 * Reads return copies, so callers can never mutate the state by accident.
 */
import ingestedFeed from "../../data/feed/ingested.json";
import { buildSeedData, type SeedData } from "../../data/seed-data";
import type {
  Company,
  FeedItem,
  Lesson,
  Progress,
  RoadmapStep,
  SurveyResponse,
  TutorMessage,
  User,
} from "../types";
import { mockExtraMethods } from "./mock-extra";
import { mockLessonV2Methods } from "./lesson-v2-mock";
import type { DataStore, NewFeedItemRow, NewRoadmapStepRow } from "./store";

const globalForMock = globalThis as unknown as { __vcaMockState?: SeedData };

/** Merges the real, ingested feed (scripts/ingest-feed.ts) into the seed feed, skipping ids or source URLs already present. */
function withIngestedFeed(seed: SeedData): SeedData {
  const ids = new Set(seed.feed.map((f) => f.id));
  const urls = new Set(seed.feed.map((f) => f.sourceUrl).filter(Boolean));
  for (const item of ingestedFeed as FeedItem[]) {
    if (ids.has(item.id) || (item.sourceUrl && urls.has(item.sourceUrl))) continue;
    seed.feed.push(item);
  }
  return seed;
}

function state(): SeedData {
  if (!globalForMock.__vcaMockState) globalForMock.__vcaMockState = withIngestedFeed(buildSeedData());
  return globalForMock.__vcaMockState;
}

const copy = <T>(value: T): T => structuredClone(value);
const newId = (prefix: string): string => `${prefix}-${crypto.randomUUID()}`;
const byNewest = <T extends { publishedAt: string }>(a: T, b: T): number => b.publishedAt.localeCompare(a.publishedAt);

function insertStep(s: SeedData, row: NewRoadmapStepRow): RoadmapStep {
  const step: RoadmapStep = {
    id: row.id ?? newId("step"),
    fieldId: row.fieldId,
    title: row.title,
    description: row.description,
    parentIds: [...row.parentIds],
    depth: row.depth,
    availableFrom: row.availableFrom,
    createdAt: new Date().toISOString(),
  };
  s.steps.push(step);
  return step;
}

export function createMockStore(): DataStore {
  return {
    kind: "mock",
    ...mockLessonV2Methods,
    ...mockExtraMethods,

    // Companies
    async listCompanies() {
      return copy(state().companies);
    },
    async getCompany(companyId) {
      return copy(state().companies.find((c) => c.id === companyId) ?? null);
    },
    async updateCompanySetup(input) {
      const company: Company | undefined = state().companies.find((c) => c.id === input.companyId);
      if (!company) throw new Error(`Unknown company: ${input.companyId}`);
      company.objectives = [...input.objectives];
      company.stack = [...input.stack];
      company.workflows = copy(input.workflows);
      if (input.aiProviderLabel !== undefined) company.aiProviderLabel = input.aiProviderLabel;
      return copy(company);
    },

    // Fields and roles
    async listFields() {
      return copy(state().fields);
    },
    async getField(fieldId) {
      return copy(state().fields.find((f) => f.id === fieldId) ?? null);
    },
    async listRoles(companyId) {
      return copy(state().roles.filter((r) => r.companyId === companyId));
    },
    async getRole(roleId) {
      return copy(state().roles.find((r) => r.id === roleId) ?? null);
    },

    // Users
    async listUsers() {
      return copy(state().users);
    },
    async listUsersByCompany(companyId) {
      return copy(state().users.filter((u) => u.companyId === companyId));
    },
    async getUser(userId) {
      return copy(state().users.find((u) => u.id === userId) ?? null);
    },
    async createUser(input) {
      const user: User = { ...copy(input), createdAt: new Date().toISOString() };
      state().users.push(user);
      return copy(user);
    },

    // Survey
    async getSurvey(userId) {
      return copy(state().surveys.find((r) => r.userId === userId) ?? null);
    },
    async saveSurvey(userId, answers) {
      const s = state();
      const response: SurveyResponse = { userId, answers: copy(answers), completedAt: new Date().toISOString() };
      const index = s.surveys.findIndex((r) => r.userId === userId);
      if (index >= 0) s.surveys[index] = response;
      else s.surveys.push(response);
      return copy(response);
    },

    // Feed
    async listFeed(fieldId, opts) {
      const items = state()
        .feed.filter((f) => f.fieldId === fieldId)
        .sort(byNewest);
      return copy(opts?.limit !== undefined ? items.slice(0, opts.limit) : items);
    },
    async getFeedItem(feedItemId) {
      return copy(state().feed.find((f) => f.id === feedItemId) ?? null);
    },
    async createFeedItem(row: NewFeedItemRow, newStep?: NewRoadmapStepRow | null) {
      const s = state();
      const step = newStep ? insertStep(s, newStep) : null;
      const item = {
        id: row.id ?? newId("feed"),
        fieldId: row.fieldId,
        kind: row.kind,
        title: row.title,
        summary: row.summary,
        body: row.body,
        sourceUrl: row.sourceUrl,
        sourceName: row.sourceName,
        tags: [...row.tags],
        publishedAt: row.publishedAt ?? new Date().toISOString(),
        stepId: step ? step.id : row.stepId,
        publishedBy: row.publishedBy,
        sourceId: row.sourceId ?? null,
      };
      s.feed.push(item);
      return copy({ item, step });
    },

    // Roadmap
    async listSteps(fieldId) {
      return copy(
        state()
          .steps.filter((st) => st.fieldId === fieldId)
          .sort((a, b) => a.depth - b.depth || a.createdAt.localeCompare(b.createdAt)),
      );
    },
    async getStep(stepId) {
      return copy(state().steps.find((st) => st.id === stepId) ?? null);
    },
    async createStep(row) {
      return copy(insertStep(state(), row));
    },
    async listLessons(stepIds) {
      const wanted = new Set(stepIds);
      return copy(state().lessons.filter((l) => wanted.has(l.stepId)).sort((a, b) => a.position - b.position));
    },
    async createLesson(input) {
      const s = state();
      const siblings = s.lessons.filter((l) => l.stepId === input.stepId);
      const lesson: Lesson = {
        id: newId("lesson"),
        stepId: input.stepId,
        kind: input.kind,
        title: input.title,
        content: input.content,
        minutes: input.minutes,
        position: input.position ?? siblings.reduce((max, l) => Math.max(max, l.position + 1), 0),
      };
      s.lessons.push(lesson);
      return copy(lesson);
    },

    // Progress
    async listProgress(userId) {
      return copy(state().progress.filter((p) => p.userId === userId));
    },
    async listProgressForUsers(userIds) {
      const wanted = new Set(userIds);
      return copy(state().progress.filter((p) => wanted.has(p.userId)));
    },
    async upsertProgress(row) {
      const s = state();
      const saved: Progress = copy(row);
      const index = s.progress.findIndex((p) => p.userId === row.userId && p.stepId === row.stepId);
      if (index >= 0) s.progress[index] = saved;
      else s.progress.push(saved);
      return copy(saved);
    },

    // Tutor
    async listTutorMessages(userId, opts) {
      const messages = state()
        .tutorMessages.filter((m) => m.userId === userId)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
      // With a limit, keep the most recent messages, still oldest first.
      return copy(opts?.limit !== undefined ? messages.slice(-opts.limit) : messages);
    },
    async addTutorMessage(msg) {
      const message: TutorMessage = { ...msg, id: newId("msg"), createdAt: new Date().toISOString() };
      state().tutorMessages.push(message);
      return copy(message);
    },

    // Admin
    async counts() {
      const s = state();
      return {
        companies: s.companies.length,
        users: s.users.length,
        feedItems: s.feed.length,
        steps: s.steps.length,
        lessons: s.lessons.length,
      };
    },
  };
}
