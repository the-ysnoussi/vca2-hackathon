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
  | "lesson-architect" // (v1, kept for old cached lessons) step + learner context → a one-shot lesson
  | "lesson-planner" // (v2) step + learner context → the lesson map: stations with opening questions, final exercise, rubric
  | "station-teacher" // (v2) station + the learner's opening answer + context → short lesson, work object, check, repair
  | "grader" // learner's exercise answer + rubric → feedback and mastery
  | "profile-analyst" // (MVP onboarding) quiz answers + firm context + skill tree → the 3+3 analysis, acquired skills, first training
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
