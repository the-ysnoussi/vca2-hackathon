/**
 * The pluggable AI layer (wave 0 signatures). B4 implements it.
 * The company brings its own AI: Claude (default), any OpenAI-compatible API (OpenAI, Mistral…),
 * or a local model (Ollama / vLLM expose an OpenAI-compatible endpoint). Server-only; keys from env.
 */
import "server-only";
import { z } from "zod";
import { createAnthropicProvider } from "./anthropic";
import { createClaudeCliProvider } from "./claude-cli";
import { createOpenAiCompatibleProvider } from "./openai-compatible";

/** claude-cli: the local `claude` program (Claude Code, logged-in subscription). Dev machines only, never on Vercel. */
export type AiProviderName = "anthropic" | "openai-compatible" | "claude-cli";

/** Model tier per agent: fast for batch work (feed editing), smart for teaching and grading. */
export type ModelTier = "fast" | "smart";

export interface AiMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatOptions {
  system: string;
  maxTokens?: number;
  signal?: AbortSignal;
  /** Overrides the provider's default model for this call (e.g. per agent tier). */
  model?: string;
}

export interface AiProvider {
  readonly name: AiProviderName;
  readonly model: string;
  /** Streams the answer as text chunks. Throws AiUnavailableError when the provider can't answer. */
  chat(messages: AiMessage[], opts: ChatOptions): AsyncIterable<string>;
}

/** The provider failed (missing config, network, timeout, rate limit, 5xx). Callers fall back. */
export class AiUnavailableError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "AiUnavailableError";
  }
}

const envSchema = z.object({
  AI_PROVIDER: z.enum(["anthropic", "openai-compatible", "claude-cli"]).default("anthropic"),
  CLAUDE_CLI_BIN: z.string().trim().optional(),
  AI_API_KEY: z.string().trim().optional(),
  AI_BASE_URL: z.string().trim().optional(),
  AI_MODEL: z.string().trim().optional(),
});

const DEFAULT_ANTHROPIC_MODEL = "claude-sonnet-5-5";

/** Builds the provider from env (AI_PROVIDER, AI_API_KEY, AI_BASE_URL, AI_MODEL). Throws AiUnavailableError when misconfigured. */
export function getAiProvider(): AiProvider {
  const parsed = envSchema.safeParse({
    AI_PROVIDER: process.env.AI_PROVIDER || undefined,
    AI_API_KEY: process.env.AI_API_KEY,
    AI_BASE_URL: process.env.AI_BASE_URL,
    AI_MODEL: process.env.AI_MODEL,
    CLAUDE_CLI_BIN: process.env.CLAUDE_CLI_BIN,
  });
  if (!parsed.success) throw new AiUnavailableError("Invalid AI_* environment configuration");
  const env = parsed.data;

  if (env.AI_PROVIDER === "claude-cli") {
    if (process.env.VERCEL) throw new AiUnavailableError("claude-cli is not available on Vercel");
    return createClaudeCliProvider({ model: env.AI_MODEL || DEFAULT_ANTHROPIC_MODEL, bin: env.CLAUDE_CLI_BIN || undefined });
  }

  if (env.AI_PROVIDER === "anthropic") {
    if (!env.AI_API_KEY) throw new AiUnavailableError("AI_API_KEY is missing");
    return createAnthropicProvider({
      apiKey: env.AI_API_KEY,
      model: env.AI_MODEL || DEFAULT_ANTHROPIC_MODEL,
      baseUrl: env.AI_BASE_URL,
    });
  }

  if (!env.AI_BASE_URL || !env.AI_MODEL) {
    throw new AiUnavailableError("AI_BASE_URL and AI_MODEL are required for openai-compatible");
  }
  return createOpenAiCompatibleProvider({
    apiKey: env.AI_API_KEY || undefined,
    model: env.AI_MODEL,
    baseUrl: env.AI_BASE_URL,
  });
}
