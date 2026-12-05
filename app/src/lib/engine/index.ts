/**
 * The engine's public API (wave 0 signatures). B5 replaces the bodies; the signatures are the contract
 * that pages (B3), the tutor (B4) and the API routes call. Server-only.
 *
 * Access rules live here: every write takes the actor's Session and checks it (admin passes everything).
 */
import "server-only";
import { getStore } from "../data";
import type {
  Company,
  CompanySetupInput,
  EmployeeOverview,
  FeedItem,
  HrTeamView,
  Lesson,
  NewFeedItemInput,
  NewLessonInput,
  NewRoadmapStepInput,
  Roadmap,
  Progress,
  RoadmapNode,
  RoadmapStep,
  Session,
  SurveyAnswers,
  SurveyResponse,
  User,
} from "../types";
import { buildOverview } from "./progress";
import { computeGaps, rankTeam } from "./hr";
import { normalizeCompanySetup } from "./company";
import { buildFeedRow, buildStepRow, canWriteContent, depthFor } from "./publish";
import { buildNodes, computeStatus, indexProgress } from "./roadmap";
import {
  companySetupSchema,
  newFeedItemSchema,
  newLessonSchema,
  newRoadmapStepSchema,
  stepProgressStatusSchema,
  validateSurveyAnswers,
} from "./validation";

export type EngineErrorCode = "forbidden" | "not_found" | "invalid" | "locked";

/** Typed failure; pages and routes map it to a French message (never leak `message` raw to users). */
export class EngineError extends Error {
  constructor(
    public readonly code: EngineErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "EngineError";
  }
}

// ---------- Helpers ----------

function requireContentWriter(actor: Session): void {
  if (!canWriteContent(actor)) throw new EngineError("forbidden", "Only supplier or admin may write content");
}

function parseOrThrow<T>(schema: { safeParse(v: unknown): { success: true; data: T } | { success: false } }, raw: unknown): T {
  const result = schema.safeParse(raw);
  if (!result.success) throw new EngineError("invalid", "Invalid input");
  return result.data;
}

interface Placement {
  user: User;
  roleId: string;
  fieldId: string;
}

/** The user and the field they work in; null when they have no role (admin, supplier, unassigned). */
async function placementOf(userId: string): Promise<Placement | null> {
  const store = getStore();
  const user = await store.getUser(userId);
  if (!user?.roleId) return null;
  const role = await store.getRole(user.roleId);
  return role ? { user, roleId: role.id, fieldId: role.fieldId } : null;
}

async function nodesFor(fieldId: string, progress: Progress[], nowMs: number): Promise<RoadmapNode[]> {
  const store = getStore();
  const steps = await store.listSteps(fieldId);
  const lessons = await store.listLessons(steps.map((s) => s.id));
  return buildNodes(steps, progress, lessons, nowMs);
}

// ---------- Reads ----------

/** The feed of the user's field, newest first. Empty array when the user has no role. */
export async function getFeedForUser(userId: string, opts?: { limit?: number }): Promise<FeedItem[]> {
  const placement = await placementOf(userId);
  if (!placement) return [];
  return getStore().listFeed(placement.fieldId, opts);
}

/** The user's roadmap with computed statuses, null when the user has no role/field. */
export async function getRoadmapForUser(userId: string): Promise<Roadmap | null> {
  const placement = await placementOf(userId);
  if (!placement) return null;
  const store = getStore();
  const field = await store.getField(placement.fieldId);
  if (!field) return null;
  const progress = await store.listProgress(userId);
  return { field, nodes: await nodesFor(field.id, progress, Date.now()) };
}

export async function getEmployeeOverview(userId: string): Promise<EmployeeOverview | null> {
  const store = getStore();
  const user = await store.getUser(userId);
  if (!user) return null;
  const role = user.roleId ? await store.getRole(user.roleId) : null;
  const field = role ? await store.getField(role.fieldId) : null;
  const [steps, progress, survey] = await Promise.all([
    field ? store.listSteps(field.id) : Promise.resolve([]),
    store.listProgress(userId),
    store.getSurvey(userId),
  ]);
  return buildOverview({ user, role, field, steps, progress, hasSurvey: survey !== null, nowMs: Date.now() });
}

/** HR view of one company. Callers must check the session may see this company. */
export async function getHrTeamView(companyId: string): Promise<HrTeamView | null> {
  const store = getStore();
  const company = await store.getCompany(companyId);
  if (!company) return null;

  const [users, roles, fields] = await Promise.all([
    store.listUsersByCompany(companyId),
    store.listRoles(companyId),
    store.listFields(),
  ]);
  const staff = users.filter((u) => u.access === "employee");
  const rolesById = new Map(roles.map((r) => [r.id, r]));
  const fieldsById = new Map(fields.map((f) => [f.id, f]));
  const fieldIds = [...new Set(staff.flatMap((u) => (u.roleId ? [rolesById.get(u.roleId)?.fieldId ?? ""] : [])).filter(Boolean))];

  const [stepLists, progress, surveys] = await Promise.all([
    Promise.all(fieldIds.map((id) => store.listSteps(id))),
    store.listProgressForUsers(staff.map((u) => u.id)),
    Promise.all(staff.map((u) => store.getSurvey(u.id))),
  ]);
  const stepsByField = Object.fromEntries(fieldIds.map((id, i) => [id, stepLists[i]]));
  const nowMs = Date.now();

  const employees = staff.map((user, i) => {
    const role = user.roleId ? (rolesById.get(user.roleId) ?? null) : null;
    const field = role ? (fieldsById.get(role.fieldId) ?? null) : null;
    return buildOverview({
      user,
      role,
      field,
      steps: field ? (stepsByField[field.id] ?? []) : [],
      progress: progress.filter((p) => p.userId === user.id),
      hasSurvey: surveys[i] !== null,
      nowMs,
    });
  });

  const placed = employees.flatMap((o) => (o.field ? [{ userId: o.user.id, fieldId: o.field.id }] : []));
  const gaps = computeGaps(placed, stepsByField, progress, nowMs);
  return { company, employees, gaps, ...rankTeam(employees) };
}

// ---------- Writes (each checks the actor) ----------

/** supplier | admin. Optionally creates a linked roadmap step in the same write. */
export async function publishFeedItem(
  input: NewFeedItemInput,
  actor: Session,
): Promise<{ item: FeedItem; step: RoadmapStep | null }> {
  requireContentWriter(actor);
  const data: NewFeedItemInput = parseOrThrow(newFeedItemSchema, input);
  const store = getStore();
  if (!(await store.getField(data.fieldId))) throw new EngineError("not_found", "Unknown field");

  let stepRow = null;
  if (data.newStep) {
    // the step always lives in the item's field
    const stepInput = { ...data.newStep, fieldId: data.fieldId };
    const depth = depthFor(stepInput.parentIds, await store.listSteps(data.fieldId));
    if (depth === null) throw new EngineError("invalid", "Unknown parent step");
    stepRow = buildStepRow(stepInput, depth, new Date());
  }
  return store.createFeedItem(buildFeedRow(data, actor), stepRow);
}

/** supplier | admin */
export async function addRoadmapStep(input: NewRoadmapStepInput, actor: Session): Promise<RoadmapStep> {
  requireContentWriter(actor);
  const data: NewRoadmapStepInput = parseOrThrow(newRoadmapStepSchema, input);
  const store = getStore();
  if (!(await store.getField(data.fieldId))) throw new EngineError("not_found", "Unknown field");
  const depth = depthFor(data.parentIds, await store.listSteps(data.fieldId));
  if (depth === null) throw new EngineError("invalid", "Unknown parent step");
  return store.createStep(buildStepRow(data, depth, new Date()));
}

/** supplier | admin */
export async function addLesson(input: NewLessonInput, actor: Session): Promise<Lesson> {
  requireContentWriter(actor);
  const data: NewLessonInput = parseOrThrow(newLessonSchema, input);
  const store = getStore();
  if (!(await store.getStep(data.stepId))) throw new EngineError("not_found", "Unknown step");
  const existing = await store.listLessons([data.stepId]);
  const position = existing.reduce((max, l) => Math.max(max, l.position), 0) + 1;
  return store.createLesson({ ...data, position });
}

/** supplier | admin */
export async function saveCompanySetup(input: CompanySetupInput, actor: Session): Promise<Company> {
  requireContentWriter(actor);
  const data: CompanySetupInput = parseOrThrow(companySetupSchema, input);
  const store = getStore();
  if (!(await store.getCompany(data.companyId))) throw new EngineError("not_found", "Unknown company");
  return store.updateCompanySetup(normalizeCompanySetup(data));
}

/** employee, for themselves */
export async function submitSurvey(answers: SurveyAnswers, actor: Session): Promise<SurveyResponse> {
  if (actor.access !== "employee") throw new EngineError("forbidden", "Only employees fill the survey");
  const check = validateSurveyAnswers(answers);
  if (!check.ok) throw new EngineError("invalid", `Invalid survey: ${check.reason}`);
  return getStore().saveSurvey(actor.userId, check.answers);
}

/** employee, for themselves, on a step of their own field that is available or in progress. Returns the updated node. */
export async function setStepProgress(
  stepId: string,
  status: "in_progress" | "done",
  actor: Session,
): Promise<RoadmapNode> {
  if (actor.access !== "employee") throw new EngineError("forbidden", "Only employees have a progress");
  const wanted = parseOrThrow(stepProgressStatusSchema, status);
  const placement = await placementOf(actor.userId);
  if (!placement) throw new EngineError("forbidden", "No role assigned");

  const store = getStore();
  const step = await store.getStep(stepId);
  if (!step) throw new EngineError("not_found", "Unknown step");
  if (step.fieldId !== placement.fieldId) throw new EngineError("forbidden", "Step of another field");

  const progress = await store.listProgress(actor.userId);
  const nowMs = Date.now();
  const current = computeStatus(step, indexProgress(progress), nowMs);
  if (current === "locked") throw new EngineError("locked", "Step is locked");
  if (current === "done" && wanted === "in_progress") throw new EngineError("invalid", "Step already done");

  const existing = progress.find((p) => p.stepId === stepId);
  const nowIso = new Date(nowMs).toISOString();
  const saved =
    current === wanted && existing
      ? existing
      : await store.upsertProgress({
          userId: actor.userId,
          stepId,
          status: wanted,
          score: wanted === "done" ? 1 : 0.5,
          startedAt: existing?.startedAt ?? nowIso,
          completedAt: wanted === "done" ? nowIso : null,
        });

  const nextProgress = [...progress.filter((p) => p.stepId !== stepId), saved];
  const nodes = await nodesFor(placement.fieldId, nextProgress, nowMs);
  const node = nodes.find((n) => n.id === stepId);
  if (!node) throw new EngineError("not_found", "Unknown step");
  return node;
}
