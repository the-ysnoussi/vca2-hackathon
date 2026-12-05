/**
 * The pluggable AI layer (wave 0 signatures). B4 implements it.
 * The company brings its own AI: Claude (default), any OpenAI-compatible API (OpenAI, Mistral…),
 * or a local model (Ollama / vLLM expose an OpenAI-compatible endpoint). Server-only; keys from env.
 */
import "server-only";

export type AiProviderName = "anthropic" | "openai-compatible";

export interface AiMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatOptions {
  system: string;
  maxTokens?: number;
  signal?: AbortSignal;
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

/** Builds the provider from env (AI_PROVIDER, AI_API_KEY, AI_BASE_URL, AI_MODEL). */
export function getAiProvider(): AiProvider {
  throw new AiUnavailableError("not implemented: B4 (getAiProvider)");
}
