/** Pure roadmap logic: no I/O, no server-only, safe to import from scripts and tests. */
import type { Lesson, Progress, RoadmapNode, RoadmapStep, StepStatus } from "../types";

export const NEW_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

export type ProgressByStep = ReadonlyMap<string, Progress>;

export function indexProgress(progress: readonly Progress[]): Map<string, Progress> {
  return new Map(progress.map((p) => [p.stepId, p]));
}

/**
 * Stored progress wins; else available when every parent is done and the step is already live; else locked.
 * Only in_progress and done are stored, so a step published now reaches every employee of the field with no writes.
 */
export function computeStatus(step: RoadmapStep, progress: ProgressByStep, nowMs: number): StepStatus {
  const stored = progress.get(step.id);
  if (stored) return stored.status;
  if (Date.parse(step.availableFrom) > nowMs) return "locked";
  const parentsDone = step.parentIds.every((id) => progress.get(id)?.status === "done");
  return parentsDone ? "available" : "locked";
}

export function isNewStep(step: RoadmapStep, nowMs: number): boolean {
  const from = Date.parse(step.availableFrom);
  return from <= nowMs && nowMs - from <= NEW_WINDOW_MS;
}

export function masteryOf(status: StepStatus): number {
  if (status === "done") return 1;
  if (status === "in_progress") return 0.5;
  return 0;
}

/** Steps with their computed status for one employee, ordered by depth then availability date. */
export function buildNodes(
  steps: readonly RoadmapStep[],
  progress: readonly Progress[],
  lessons: readonly Lesson[],
  nowMs: number,
): RoadmapNode[] {
  const byStep = indexProgress(progress);
  const lessonsByStep = new Map<string, Lesson[]>();
  for (const lesson of lessons) {
    const list = lessonsByStep.get(lesson.stepId) ?? [];
    list.push(lesson);
    lessonsByStep.set(lesson.stepId, list);
  }
  return [...steps]
    .sort((a, b) => a.depth - b.depth || Date.parse(a.availableFrom) - Date.parse(b.availableFrom))
    .map((step) => {
      const status = computeStatus(step, byStep, nowMs);
      return {
        ...step,
        status,
        isNew: isNewStep(step, nowMs),
        mastery: masteryOf(status),
        lessons: (lessonsByStep.get(step.id) ?? []).sort((a, b) => a.position - b.position),
      };
    });
}
