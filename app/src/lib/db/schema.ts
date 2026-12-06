/**
 * Postgres schema (Drizzle). Mirrors lib/types.ts; the stores map rows to those types.
 * Text ids (slug-like) so seed data, mocks and the database share the same ids.
 * Hackathon: `npm run db:push` applies it, no migration history.
 */
import {
  boolean,
  index,
  uniqueIndex,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  real,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import type { GradeResult, LessonMap, StationTeaching, LessonRubricJson, LessonSectionsJson, LessonSourcesJson, SurveyAnswers, Workflow } from "../types";

export const accessLevel = pgEnum("access_level", ["admin", "supplier", "hr", "employee"]);
export const family = pgEnum("family", ["creatifs", "tech", "conseil", "terrain"]);
export const feedKind = pgEnum("feed_kind", ["skill", "repo", "prompt", "tool", "project", "news"]);
export const lessonKind = pgEnum("lesson_kind", ["demo", "case", "tutorial"]);
export const progressStatus = pgEnum("progress_status", ["in_progress", "done"]);
export const messageRole = pgEnum("message_role", ["user", "assistant"]);
export const proposalStatus = pgEnum("proposal_status", ["pending", "approved", "rejected"]);

const ts = (name: string) => timestamp(name, { withTimezone: true, mode: "date" });

export const companies = pgTable("companies", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  sector: text("sector").notNull(),
  objectives: jsonb("objectives").$type<string[]>().notNull().default([]),
  stack: jsonb("stack").$type<string[]>().notNull().default([]),
  workflows: jsonb("workflows").$type<Workflow[]>().notNull().default([]),
  aiProviderLabel: text("ai_provider_label").notNull().default("Claude"),
});

export const fields = pgTable("fields", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  family: family("family").notNull(),
});

export const companyRoles = pgTable(
  "company_roles",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    fieldId: text("field_id")
      .notNull()
      .references(() => fields.id),
    title: text("title").notNull(),
    family: family("family").notNull(),
    cardTitle: text("card_title").notNull(),
    cardImageKey: text("card_image_key").notNull(),
    workflowIds: jsonb("workflow_ids").$type<string[]>().notNull().default([]),
    tools: jsonb("tools").$type<string[]>().notNull().default([]),
  },
  (t) => [index("company_roles_company_idx").on(t.companyId)],
);

export const users = pgTable(
  "users",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull().unique(),
    access: accessLevel("access").notNull(),
    companyId: text("company_id").references(() => companies.id, { onDelete: "cascade" }),
    roleId: text("role_id").references(() => companyRoles.id, { onDelete: "set null" }),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [index("users_company_idx").on(t.companyId)],
);

export const surveyResponses = pgTable("survey_responses", {
  userId: text("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  answers: jsonb("answers").$type<SurveyAnswers>().notNull(),
  completedAt: ts("completed_at").notNull().defaultNow(),
});

export const roadmapSteps = pgTable(
  "roadmap_steps",
  {
    id: text("id").primaryKey(),
    fieldId: text("field_id")
      .notNull()
      .references(() => fields.id),
    title: text("title").notNull(),
    description: text("description").notNull(),
    depth: integer("depth").notNull().default(0),
    availableFrom: ts("available_from").notNull().defaultNow(),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [index("roadmap_steps_field_idx").on(t.fieldId)],
);

/** The tree edges: stepId is available once every parentId is done. */
export const stepParents = pgTable(
  "step_parents",
  {
    stepId: text("step_id")
      .notNull()
      .references(() => roadmapSteps.id, { onDelete: "cascade" }),
    parentId: text("parent_id")
      .notNull()
      .references(() => roadmapSteps.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.stepId, t.parentId] })],
);

export const lessons = pgTable(
  "lessons",
  {
    id: text("id").primaryKey(),
    stepId: text("step_id")
      .notNull()
      .references(() => roadmapSteps.id, { onDelete: "cascade" }),
    kind: lessonKind("kind").notNull(),
    title: text("title").notNull(),
    content: text("content").notNull(),
    minutes: integer("minutes").notNull().default(10),
    position: integer("position").notNull().default(0),
  },
  (t) => [index("lessons_step_idx").on(t.stepId)],
);

export const feedItems = pgTable(
  "feed_items",
  {
    id: text("id").primaryKey(),
    fieldId: text("field_id")
      .notNull()
      .references(() => fields.id),
    kind: feedKind("kind").notNull(),
    title: text("title").notNull(),
    summary: text("summary").notNull(),
    body: text("body"),
    sourceUrl: text("source_url"),
    sourceName: text("source_name"),
    tags: jsonb("tags").$type<string[]>().notNull().default([]),
    publishedAt: ts("published_at").notNull().defaultNow(),
    stepId: text("step_id").references(() => roadmapSteps.id, { onDelete: "set null" }),
    publishedBy: text("published_by").references(() => users.id, { onDelete: "set null" }),
    sourceId: text("source_id"),
  },
  (t) => [index("feed_items_field_published_idx").on(t.fieldId, t.publishedAt)],
);

export const progress = pgTable(
  "progress",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    stepId: text("step_id")
      .notNull()
      .references(() => roadmapSteps.id, { onDelete: "cascade" }),
    status: progressStatus("status").notNull(),
    score: real("score").notNull().default(0),
    startedAt: ts("started_at").notNull().defaultNow(),
    completedAt: ts("completed_at"),
  },
  (t) => [primaryKey({ columns: [t.userId, t.stepId] })],
);

export const tutorMessages = pgTable(
  "tutor_messages",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: messageRole("role").notNull(),
    content: text("content").notNull(),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [index("tutor_messages_user_idx").on(t.userId, t.createdAt)],
);

export const feedInteractions = pgTable(
  "feed_interactions",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    feedItemId: text("feed_item_id")
      .notNull()
      .references(() => feedItems.id, { onDelete: "cascade" }),
    starred: boolean("starred").notNull().default(false),
    saved: boolean("saved").notNull().default(false),
    updatedAt: ts("updated_at").notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.feedItemId] }), index("feed_interactions_item_idx").on(t.feedItemId)],
);

export const sourceFollows = pgTable(
  "source_follows",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    sourceId: text("source_id").notNull(),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.sourceId] })],
);

/** One personal lesson per (user, step); regenerating replaces it. */
export const generatedLessons = pgTable(
  "generated_lessons",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    stepId: text("step_id")
      .notNull()
      .references(() => roadmapSteps.id, { onDelete: "cascade" }),
    objective: text("objective").notNull(),
    companyObjective: text("company_objective").notNull(),
    whyForYou: text("why_for_you").notNull(),
    sections: jsonb("sections").$type<LessonSectionsJson>().notNull(),
    rubric: jsonb("rubric").$type<LessonRubricJson>().notNull(),
    sources: jsonb("sources").$type<LessonSourcesJson>().notNull(),
    minutes: integer("minutes").notNull(),
    model: text("model").notNull(),
    generatedAt: ts("generated_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("generated_lessons_user_step_idx").on(t.userId, t.stepId)],
);

export const lessonAttempts = pgTable(
  "lesson_attempts",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    stepId: text("step_id")
      .notNull()
      .references(() => roadmapSteps.id, { onDelete: "cascade" }),
    lessonId: text("lesson_id").notNull(),
    answer: text("answer").notNull(),
    grade: jsonb("grade").$type<GradeResult | null>(),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [index("lesson_attempts_user_step_idx").on(t.userId, t.stepId)],
);

export const curriculumProposals = pgTable(
  "curriculum_proposals",
  {
    id: text("id").primaryKey(),
    fieldId: text("field_id")
      .notNull()
      .references(() => fields.id),
    title: text("title").notNull(),
    description: text("description").notNull(),
    parentIds: jsonb("parent_ids").$type<string[]>().notNull().default([]),
    feedItemIds: jsonb("feed_item_ids").$type<string[]>().notNull().default([]),
    whyNow: text("why_now").notNull(),
    status: proposalStatus("status").notNull().default("pending"),
    createdAt: ts("created_at").notNull().defaultNow(),
    decidedBy: text("decided_by").references(() => users.id, { onDelete: "set null" }),
    decidedAt: ts("decided_at"),
    createdStepId: text("created_step_id").references(() => roadmapSteps.id, { onDelete: "set null" }),
  },
  (t) => [index("curriculum_proposals_field_idx").on(t.fieldId, t.status)],
);

/** Lesson v2: the lesson map per (user, step), stored whole. */
export const lessonMaps = pgTable(
  "lesson_maps",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    stepId: text("step_id")
      .notNull()
      .references(() => roadmapSteps.id, { onDelete: "cascade" }),
    map: jsonb("map").$type<LessonMap>().notNull(),
    updatedAt: ts("updated_at").notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.stepId] })],
);

/** Lesson v2: the teaching of one station for one opening answer (cache). */
export const stationTeachings = pgTable(
  "station_teachings",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    stepId: text("step_id").notNull(),
    stationId: text("station_id").notNull(),
    openingOptionId: text("opening_option_id").notNull(),
    teaching: jsonb("teaching").$type<StationTeaching>().notNull(),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.stepId, t.stationId, t.openingOptionId] })],
);

export const lessonEvents = pgTable(
  "lesson_events",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    stepId: text("step_id").notNull(),
    stationId: text("station_id"),
    type: text("type").notNull(),
    data: jsonb("data").$type<Record<string, string | number | boolean>>().notNull().default({}),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [index("lesson_events_user_step_idx").on(t.userId, t.stepId)],
);
