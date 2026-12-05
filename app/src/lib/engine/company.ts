/** Pure helper for company setup: tidy lists before they are stored. No I/O, no server-only. */
import type { CompanySetupInput } from "../types";

const dedupe = (items: readonly string[]): string[] => [...new Set(items.map((s) => s.trim()).filter(Boolean))];

export function normalizeCompanySetup(input: CompanySetupInput): CompanySetupInput {
  return {
    ...input,
    objectives: dedupe(input.objectives),
    stack: dedupe(input.stack),
    workflows: input.workflows.map((w) => ({ ...w, name: w.name.trim(), description: w.description.trim() })),
  };
}
