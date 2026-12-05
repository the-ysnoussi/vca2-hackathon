import steps from "@/data/mock/steps.json";
import type { MapStep } from "@/components/screens/Parcours";

/** The engine's skill tree, trimmed to what the onboarding draws. */
export const MAP_STEPS: MapStep[] = (steps as { id: string; fieldId: string; title: string; depth: number }[]).map(
  ({ id, fieldId, title, depth }) => ({ id, fieldId, title, depth }),
);
