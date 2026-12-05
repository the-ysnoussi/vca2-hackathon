import "server-only";
import { getStore } from "@/lib/data";
import type { Field, RoadmapStep } from "@/lib/types";

/** Every field with every step, for the pickers on the supplier forms. */
export async function loadFieldsAndSteps(): Promise<{ fields: Field[]; steps: RoadmapStep[] }> {
  const store = getStore();
  const fields = await store.listFields();
  const steps = (await Promise.all(fields.map((f) => store.listSteps(f.id)))).flat();
  return { fields, steps };
}
