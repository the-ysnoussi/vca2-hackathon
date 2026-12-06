import sessions from "@/data/lessons/sessions.json";
import progress from "@/data/mock/progress.json";
import steps from "@/data/mock/steps.json";
import type { MapStep } from "@/components/screens/Parcours";

const NEW_DAYS = 21;

/** The engine's skill tree, trimmed to what the onboarding draws. A skill added in the last 3 weeks is « new ». */
export const MAP_STEPS: MapStep[] = (
  steps as { id: string; fieldId: string; title: string; depth: number; availableFrom: string }[]
).map(({ id, fieldId, title, depth, availableFrom }) => ({
  id,
  fieldId,
  title,
  depth,
  isNew: Date.now() - new Date(availableFrom).getTime() < NEW_DAYS * 86_400_000,
}));

/** What each demo employee already masters (the engine's progress): the analysis shows them in green. */
export const ACQUIRED: Record<string, string[]> = {};
for (const p of progress as { userId: string; stepId: string; status: string }[]) {
  if (p.status === "done") (ACQUIRED[p.userId] ??= []).push(p.stepId);
}

/** What a finished course taught, per employee and step: the stations of the pre-generated lesson. */
export const LEARNED: Record<string, Record<string, string[]>> = {};
for (const m of (sessions as { maps: { userId: string; stepId: string; stations: { title: string }[] }[] }).maps) {
  (LEARNED[m.userId] ??= {})[m.stepId] = m.stations.map((st) => st.title);
}
