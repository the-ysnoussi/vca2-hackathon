/** Pure progress logic: levels, mastery, employee overview. No I/O, no server-only. */
import type { CompanyRole, EmployeeOverview, Field, Progress, RoadmapStep, User } from "../types";
import { computeStatus, indexProgress, isNewStep, masteryOf } from "./roadmap";

export type Level = EmployeeOverview["level"];

/** Level 1..5 = 1 + floor(4 × done / reachable), where reachable = done + in progress + available steps. */
export function computeLevel(doneCount: number, reachableCount: number): Level {
  if (reachableCount <= 0) return 1;
  const raw = 1 + Math.floor((4 * doneCount) / reachableCount);
  return Math.min(5, Math.max(1, raw)) as Level;
}

export interface OverviewInput {
  user: User;
  role: CompanyRole | null;
  field: Field | null;
  /** steps of the user's field (empty when none) */
  steps: readonly RoadmapStep[];
  /** this user's progress rows only */
  progress: readonly Progress[];
  hasSurvey: boolean;
  nowMs: number;
}

export function buildOverview(input: OverviewInput): EmployeeOverview {
  const { user, role, field, steps, progress, hasSurvey, nowMs } = input;
  const byStep = indexProgress(progress);
  const stepIds = new Set(steps.map((s) => s.id));

  let doneCount = 0;
  let inProgressCount = 0;
  let reachableCount = 0;
  let newStepsCount = 0;
  const skills = steps.map((step) => {
    const status = computeStatus(step, byStep, nowMs);
    if (status === "done") doneCount++;
    if (status === "in_progress") inProgressCount++;
    if (status !== "locked") reachableCount++;
    if (status === "available" && isNewStep(step, nowMs)) newStepsCount++;
    return { stepId: step.id, title: step.title, mastery: masteryOf(status) };
  });

  let lastActivityAt: string | null = null;
  for (const p of progress) {
    if (!stepIds.has(p.stepId)) continue;
    for (const stamp of [p.startedAt, p.completedAt]) {
      if (stamp && (!lastActivityAt || Date.parse(stamp) > Date.parse(lastActivityAt))) lastActivityAt = stamp;
    }
  }

  return {
    user,
    role,
    field,
    level: computeLevel(doneCount, reachableCount),
    skills,
    doneCount,
    inProgressCount,
    reachableCount,
    totalCount: steps.length,
    newStepsCount,
    hasSurvey,
    lastActivityAt,
  };
}
