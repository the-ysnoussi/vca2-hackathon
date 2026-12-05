import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { AiUnavailableError, type AiMessage, type AiProvider, type ChatOptions } from "./index";

const DEFAULT_MAX_TOKENS = 700;
const REQUEST_TIMEOUT_MS = 30_000;

export function createAnthropicProvider(config: { apiKey: string; model: string; baseUrl?: string }): AiProvider {
  const client = new Anthropic({
    apiKey: config.apiKey,
    baseURL: config.baseUrl || undefined,
    timeout: REQUEST_TIMEOUT_MS,
    maxRetries: 1,
  });

  return {
    name: "anthropic",
    model: config.model,
    async *chat(messages: AiMessage[], opts: ChatOptions): AsyncIterable<string> {
      try {
        const stream = await client.messages.create(
          {
            model: opts.model ?? config.model,
            max_tokens: opts.maxTokens ?? DEFAULT_MAX_TOKENS,
            system: opts.system,
            messages,
            stream: true,
          },
          { signal: opts.signal },
        );
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            yield event.delta.text;
          }
        }
      } catch (error) {
        if (opts.signal?.aborted) throw error;
        throw new AiUnavailableError("Anthropic request failed", { cause: error });
      }
    },
  };
}
