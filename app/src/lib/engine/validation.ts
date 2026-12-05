/** zod schemas for every engine input (reused by B3's server actions) + survey answer validation. Pure. */
import { z } from "zod";
import type { SurveyAnswers, SurveyQuestion } from "../types";
import { SURVEY_QUESTIONS } from "./survey";

const id = z.string().trim().min(1).max(120);
const isoDate = z.iso.datetime({ offset: true });
const text = (max: number) => z.string().trim().min(1).max(max);
/** Empty strings from HTML forms become null. */
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((v) => (v === "" || v === undefined ? null : v), schema.nullable());
const httpUrl = z.url({ protocol: /^https?$/ }).max(2000);

export const accessLevelSchema = z.enum(["admin", "supplier", "hr", "employee"]);
export const feedKindSchema = z.enum(["skill", "repo", "prompt", "tool", "project", "news"]);
export const lessonKindSchema = z.enum(["demo", "case", "tutorial"]);
export const stepProgressStatusSchema = z.enum(["in_progress", "done"]);

export const newRoadmapStepSchema = z.object({
  fieldId: id,
  title: text(160),
  description: text(2000),
  parentIds: z.array(id).max(10),
  availableFrom: isoDate.optional(),
});

export const newFeedItemSchema = z.object({
  fieldId: id,
  kind: feedKindSchema,
  title: text(160),
  summary: text(800),
  body: optional(z.string().trim().min(1).max(12000)).optional(),
  sourceUrl: optional(httpUrl).optional(),
  sourceName: optional(text(120)).optional(),
  tags: z.array(text(40)).max(8),
  newStep: newRoadmapStepSchema.nullish(),
});

export const newLessonSchema = z.object({
  stepId: id,
  kind: lessonKindSchema,
  title: text(160),
  content: text(20000),
  minutes: z.number().int().min(1).max(240),
});

export const workflowSchema = z.object({
  id,
  name: text(120),
  description: text(600),
});

export const companySetupSchema = z.object({
  companyId: id,
  objectives: z.array(text(300)).max(20),
  stack: z.array(text(60)).max(40),
  workflows: z.array(workflowSchema).max(30),
  aiProviderLabel: text(120).optional(),
});

export const surveyAnswersSchema = z.record(z.string(), z.union([z.string().max(2000), z.array(z.string().max(200)).max(30), z.number()]));

/** Query of GET /api/feed and GET /api/roadmap. `field` is only honoured for supplier and admin. */
export const apiQuerySchema = z.object({
  field: id.optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

export type SurveyCheck = { ok: true; answers: SurveyAnswers } | { ok: false; reason: string };

function checkAnswer(q: SurveyQuestion, value: unknown): string | null {
  const allowed = new Set((q.options ?? []).map((o) => o.value));
  switch (q.kind) {
    case "single":
      return typeof value === "string" && allowed.has(value) ? null : "single";
    case "multi":
      return Array.isArray(value) &&
        value.every((v) => typeof v === "string" && allowed.has(v)) &&
        (!q.required || value.length > 0)
        ? null
        : "multi";
    case "scale":
      return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= (q.scaleMax ?? 5)
        ? null
        : "scale";
    case "text":
      return typeof value === "string" && value.length <= 1000 ? null : "text";
  }
}

/** Answers must match survey.ts: known question ids only, required ones present, values within the options. */
export function validateSurveyAnswers(raw: unknown): SurveyCheck {
  const parsed = surveyAnswersSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, reason: "shape" };
  const input = parsed.data;
  const known = new Set(SURVEY_QUESTIONS.map((q) => q.id));
  for (const key of Object.keys(input)) if (!known.has(key)) return { ok: false, reason: `unknown question ${key}` };

  const answers: SurveyAnswers = {};
  for (const q of SURVEY_QUESTIONS) {
    const value = input[q.id];
    const empty = value === undefined || value === "" || (Array.isArray(value) && value.length === 0 && !q.required);
    if (empty) {
      if (q.required) return { ok: false, reason: `missing ${q.id}` };
      continue;
    }
    const bad = checkAnswer(q, value);
    if (bad) return { ok: false, reason: `bad ${q.id} (${bad})` };
    answers[q.id] = typeof value === "string" ? value.trim() : value;
  }
  return { ok: true, answers };
}
