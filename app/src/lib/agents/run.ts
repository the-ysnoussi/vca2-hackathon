/**
 * Agent runner (contract, wave 2.0 signatures). C3 implements it.
 * - composeSystemPrompt: shared fragments + the agent's fragments + the context appendix (wrapped as data).
 * - runJsonAgent: one provider call with the agent's tier model, the reply parsed as JSON (tolerates ```json fences
 *   and prose around it), validated with the zod schema, retried once with the validation error on failure.
 * Uses getAiProvider() from lib/ai. No `server-only` import: scripts call it under `tsx --conditions=react-server`.
 */
import type { ZodType } from "zod";
import type { AgentId, RunAgentOptions } from "./types";

export function composeSystemPrompt(agent: AgentId, contextAppendix?: string): string {
  void agent;
  void contextAppendix;
  throw new Error("not implemented: C3 (composeSystemPrompt)");
}

/** `input` is serialised as the user message (JSON, or the string as-is). */
export async function runJsonAgent<T>(
  agent: AgentId,
  input: unknown,
  schema: ZodType<T>,
  opts?: RunAgentOptions,
): Promise<T> {
  void agent;
  void input;
  void schema;
  void opts;
  throw new Error("not implemented: C3 (runJsonAgent)");
}

/** Model id for a tier, from env (AI_MODEL_FAST / AI_MODEL_SMART), with sensible Claude defaults. */
export function modelForTier(tier: "fast" | "smart"): string {
  void tier;
  throw new Error("not implemented: C3 (modelForTier)");
}
