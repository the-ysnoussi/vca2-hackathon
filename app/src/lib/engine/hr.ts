/** Pure HR logic: team gaps and ahead / behind. No I/O, no server-only. */
import type { EmployeeOverview, Progress, RoadmapStep, TeamGap } from "../types";
import { computeStatus, indexProgress } from "./roadmap";

export const MAX_GAPS = 5;
export const MAX_RANKED = 2;

export interface GapEmployee {
  userId: string;
  fieldId: string;
}

/**
 * The (up to 5) steps the team is slowest on: lowest completion rate among employees of the same field,
 * counting only steps that are live for at least one of them (a step nobody can reach yet is not a gap).
 */
export function computeGaps(
  employees: readonly GapEmployee[],
  stepsByField: Readonly<Record<string, readonly RoadmapStep[]>>,
  progress: readonly Progress[],
  nowMs: number,
): TeamGap[] {
  const progressByUser = new Map<string, Progress[]>();
  for (const p of progress) {
    const list = progressByUser.get(p.userId) ?? [];
    list.push(p);
    progressByUser.set(p.userId, list);
  }
  const indexed = new Map(employees.map((e) => [e.userId, indexProgress(progressByUser.get(e.userId) ?? [])]));

  const gaps: TeamGap[] = [];
  for (const [fieldId, steps] of Object.entries(stepsByField)) {
    const team = employees.filter((e) => e.fieldId === fieldId);
    if (team.length === 0) continue;
    for (const step of steps) {
      const statuses = team.map((e) => computeStatus(step, indexed.get(e.userId) ?? new Map(), nowMs));
      const done = statuses.filter((s) => s === "done").length;
      const live = statuses.some((s) => s !== "locked");
      if (!live || done === team.length) continue;
      gaps.push({ step, fieldId, completionRate: done / team.length, employeesConcerned: team.length - done });
    }
  }
  return gaps
    .sort(
      (a, b) =>
        a.completionRate - b.completionRate ||
        b.employeesConcerned - a.employeesConcerned ||
        a.step.depth - b.step.depth,
    )
    .slice(0, MAX_GAPS);
}

/** Top and bottom of the team by level, then done count. Never overlap, empty for a team of one. */
export function rankTeam(overviews: readonly EmployeeOverview[]): { aheadIds: string[]; behindIds: string[] } {
  const sorted = [...overviews].sort(
    (a, b) => b.level - a.level || b.doneCount - a.doneCount || a.user.name.localeCompare(b.user.name),
  );
  const n = Math.min(MAX_RANKED, Math.floor(sorted.length / 2));
  return {
    aheadIds: sorted.slice(0, n).map((o) => o.user.id),
    behindIds: sorted.slice(sorted.length - n).reverse().map((o) => o.user.id),
  };
}
