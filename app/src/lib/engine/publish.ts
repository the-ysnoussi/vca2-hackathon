/** Pure helpers for writes: who may write content, and the rows to insert. No I/O, no server-only. */
import type { NewFeedItemInput, NewRoadmapStepInput, RoadmapStep, Session } from "../types";
import type { NewFeedItemRow, NewRoadmapStepRow } from "../data/store";

/** supplier and admin write content (feed, roadmap, lessons, company setup). */
export function canWriteContent(actor: Session): boolean {
  return actor.access === "supplier" || actor.access === "admin";
}

/** Depth of a new step = 1 + deepest parent, 0 for a root. Parents must all be in `fieldSteps`; null otherwise. */
export function depthFor(parentIds: readonly string[], fieldSteps: readonly RoadmapStep[]): number | null {
  const byId = new Map(fieldSteps.map((s) => [s.id, s]));
  let depth = -1;
  for (const pid of new Set(parentIds)) {
    const parent = byId.get(pid);
    if (!parent) return null;
    depth = Math.max(depth, parent.depth);
  }
  return depth + 1;
}

export function buildStepRow(input: NewRoadmapStepInput, depth: number, now: Date): NewRoadmapStepRow {
  return {
    fieldId: input.fieldId,
    title: input.title,
    description: input.description,
    parentIds: [...new Set(input.parentIds)],
    depth,
    availableFrom: input.availableFrom ?? now.toISOString(),
  };
}

export function buildFeedRow(input: NewFeedItemInput, actor: Session): NewFeedItemRow {
  return {
    fieldId: input.fieldId,
    kind: input.kind,
    title: input.title,
    summary: input.summary,
    body: input.body ?? null,
    sourceUrl: input.sourceUrl ?? null,
    sourceName: input.sourceName ?? null,
    tags: input.tags,
    stepId: null,
    publishedBy: actor.userId,
  };
}
