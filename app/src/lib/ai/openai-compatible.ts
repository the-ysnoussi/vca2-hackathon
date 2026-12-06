import "server-only";
import { z } from "zod";
import { AiUnavailableError, type AiMessage, type AiProvider, type ChatOptions } from "./index";

const DEFAULT_MAX_TOKENS = 700;
const CONNECT_TIMEOUT_MS = 30_000;

const chunkSchema = z.object({
  choices: z.array(z.object({ delta: z.object({ content: z.string().nullish() }).optional() })).optional(),
});

/** Plain fetch to `${baseUrl}/chat/completions`: OpenAI, Mistral, Ollama, vLLM. */
export function createOpenAiCompatibleProvider(config: {
  apiKey?: string;
  model: string;
  baseUrl: string;
}): AiProvider {
  const endpoint = `${config.baseUrl.replace(/\/+$/, "")}/chat/completions`;

  return {
    name: "openai-compatible",
    model: config.model,
    async *chat(messages: AiMessage[], opts: ChatOptions): AsyncIterable<string> {
      // The deadline covers getting an answer started, not the streaming: slower models (DeepSeek…) can take
      // more than 30 s to write a whole lesson, and an AbortSignal.timeout would cut them off mid-stream.
      const connect = new AbortController();
      const timer = setTimeout(() => connect.abort(new DOMException("No response in time", "TimeoutError")), CONNECT_TIMEOUT_MS);
      const signal = opts.signal ? AbortSignal.any([opts.signal, connect.signal]) : connect.signal;
      try {
        const response = await fetch(endpoint, {
          method: "POST",
          signal,
          headers: {
            "Content-Type": "application/json",
            ...(config.apiKey ? { Authorization: `Bearer ${config.apiKey}` } : {}),
          },
          body: JSON.stringify({
            model: opts.model ?? config.model,
            stream: true,
            max_tokens: opts.maxTokens ?? DEFAULT_MAX_TOKENS,
            messages: [{ role: "system", content: opts.system }, ...messages],
          }),
        });
        clearTimeout(timer);
        if (!response.ok || !response.body) {
          throw new Error(`HTTP ${response.status}`);
        }
        yield* readSseText(response.body);
      } catch (error) {
        clearTimeout(timer);
        if (opts.signal?.aborted) throw error;
        throw new AiUnavailableError("OpenAI-compatible request failed", { cause: error });
      }
    },
  };
}

async function* readSseText(body: ReadableStream<Uint8Array>): AsyncGenerator<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        const text = parseSseLine(line);
        if (text === DONE) return;
        if (text) yield text;
      }
    }
    const tail = parseSseLine(buffer);
    if (tail && tail !== DONE) yield tail;
  } finally {
    reader.releaseLock();
  }
}

const DONE = Symbol("done");

function parseSseLine(rawLine: string): string | typeof DONE | null {
  const line = rawLine.trim();
  if (!line.startsWith("data:")) return null;
  const data = line.slice(5).trim();
  if (data === "[DONE]") return DONE;
  try {
    const json = JSON.parse(data);
    // an error or a cut reply inside the stream would otherwise end as an empty answer: say it in the server log
    if (json?.error) console.error("[ai] error in stream", JSON.stringify(json.error).slice(0, 400));
    const finish = json?.choices?.[0]?.finish_reason;
    if (finish && finish !== "stop") console.error("[ai] reply ended:", finish);
    const parsed = chunkSchema.safeParse(json);
    return parsed.success ? (parsed.data.choices?.[0]?.delta?.content ?? null) : null;
  } catch {
    return null;
  }
}
