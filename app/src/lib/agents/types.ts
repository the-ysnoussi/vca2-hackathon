/**
 * The AI agents of the platform (contract, wave 2.0). Each agent = one fixed system prompt (composed from
 * fragments) + one input + one validated JSON output, except the tutor, which streams.
 * Orchestration is plain code (lib/agents/run.ts and the engine), never an agent deciding to call another.
 * No `server-only` import here so scripts (feed ingestion) can use these types.
 */
import type { ModelTier } from "../ai";

export type AgentId =
  | "feed-editor" // raw article → French feed item for one field (batch, at ingestion)
  | "curriculum-scout" // recent feed + current roadmap → proposed new roadmap steps (supplier approves)
  | "lesson-architect" // step or feed item + learner context → a personal lesson
  | "grader" // learner's exercise answer + rubric → feedback and mastery
  | "tutor"; // the chat (streams)

export interface AgentSpec {
  id: AgentId;
  tier: ModelTier;
  maxTokens: number;
  /** System prompt fragments, joined in order with "\n\n---\n\n". Shared rules come first. */
  fragments: string[];
}

export interface RunAgentOptions {
  /** Extra context appended to the system prompt (company / learner context), marked as data. */
  contextAppendix?: string;
  signal?: AbortSignal;
  /** Retries after an invalid JSON reply (default 1). */
  retries?: number;
}
