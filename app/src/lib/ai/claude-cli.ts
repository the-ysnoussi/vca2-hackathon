/**
 * Provider that runs the local `claude` program (`claude -p`, the logged-in Claude subscription).
 * One call = one process. Dev machines only: getAiProvider() refuses it on Vercel.
 * Our system prompt replaces Claude Code's (passed by file: Windows command lines are short),
 * with no tools, no user settings, no MCP, no skills, started in an empty temp folder.
 */
import "server-only";
import { spawn } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { z } from "zod";
import { AiUnavailableError, type AiMessage, type AiProvider, type ChatOptions } from "./index";

const DEFAULT_TIMEOUT_MS = 180_000;
const DEFAULT_CONCURRENCY = 2;

const envSchema = z.object({
  CLAUDE_CLI_CONCURRENCY: z.coerce.number().int().min(1).max(8).default(DEFAULT_CONCURRENCY),
  CLAUDE_CLI_TIMEOUT_MS: z.coerce.number().int().min(5_000).default(DEFAULT_TIMEOUT_MS),
});

const streamLineSchema = z.object({
  type: z.string(),
  event: z
    .object({
      type: z.string(),
      delta: z.object({ type: z.string().optional(), text: z.string().optional() }).optional(),
    })
    .optional(),
  is_error: z.boolean().optional(),
  result: z.string().optional(),
});

// --- concurrency gate (module level: shared by every call in this process) ---
let active = 0;
const waiting: Array<() => void> = [];

async function acquire(limit: number, signal?: AbortSignal): Promise<void> {
  if (active < limit) {
    active += 1;
    return;
  }
  await new Promise<void>((resolve, reject) => {
    const onAbort = () => {
      const i = waiting.indexOf(grant);
      if (i >= 0) waiting.splice(i, 1);
      reject(signal?.reason ?? new Error("aborted"));
    };
    const grant = () => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    };
    waiting.push(grant);
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

function release(): void {
  const next = waiting.shift();
  if (next) next(); // hand the slot over directly
  else active -= 1;
}

/** The conversation as stdin text: a single user message goes as-is, longer ones become a transcript. */
function renderConversation(messages: AiMessage[]): string {
  if (messages.length === 1 && messages[0].role === "user") return messages[0].content;
  const transcript = messages
    .map((m) => `${m.role === "user" ? "Utilisateur" : "Assistant"} :\n${m.content}`)
    .join("\n\n");
  return `${transcript}\n\nRéponds maintenant au dernier message de l'utilisateur, sans répéter la transcription.`;
}

function childEnv(): NodeJS.ProcessEnv {
  const env = { ...process.env };
  // With a key present the CLI would bill the API instead of the subscription.
  delete env.ANTHROPIC_API_KEY;
  delete env.ANTHROPIC_AUTH_TOKEN;
  return env;
}

/** Maps CLI failure text to a clear, safe-to-log message. */
function describeFailure(text: string): string {
  const t = text.toLowerCase();
  if (/not logged in|please run \/login|invalid api key|authentication|oauth|401/.test(t)) {
    return "Claude CLI is not logged in (run `claude` once and sign in)";
  }
  if (/usage limit|rate limit|limit reached|too many requests|429|overloaded/.test(t)) {
    return "Claude CLI usage limit reached";
  }
  if (/unrecognized_model|model.*(not found|invalid)|issue with the selected model/.test(t)) {
    return "Claude CLI does not know this model";
  }
  return `Claude CLI failed: ${text.trim().slice(0, 200) || "no output"}`;
}

export function createClaudeCliProvider(opts: { model: string; bin?: string }): AiProvider {
  const bin = opts.bin || "claude";
  const env = envSchema.parse({
    CLAUDE_CLI_CONCURRENCY: process.env.CLAUDE_CLI_CONCURRENCY || undefined,
    CLAUDE_CLI_TIMEOUT_MS: process.env.CLAUDE_CLI_TIMEOUT_MS || undefined,
  });

  return {
    name: "claude-cli",
    model: opts.model,
    async *chat(messages: AiMessage[], chat: ChatOptions): AsyncIterable<string> {
      await acquire(env.CLAUDE_CLI_CONCURRENCY, chat.signal);
      let dir: string | undefined;
      try {
        dir = await mkdtemp(join(tmpdir(), "vca-claude-"));
        const promptFile = join(dir, "system.txt");
        await writeFile(promptFile, chat.system, "utf8");
        yield* runProcess({
          bin,
          cwd: dir,
          promptFile,
          model: chat.model || opts.model,
          stdin: renderConversation(messages),
          timeoutMs: env.CLAUDE_CLI_TIMEOUT_MS,
          signal: chat.signal,
        });
      } finally {
        if (dir) await rm(dir, { recursive: true, force: true }).catch(() => undefined);
        release();
      }
    },
  };
}

interface RunArgs {
  bin: string;
  cwd: string;
  promptFile: string;
  model: string;
  stdin: string;
  timeoutMs: number;
  signal?: AbortSignal;
}

async function* runProcess(args: RunArgs): AsyncGenerator<string> {
  const child = spawn(
    args.bin,
    [
      "-p",
      "--model", args.model,
      "--system-prompt-file", args.promptFile,
      "--tools", "",
      "--setting-sources", "",
      "--strict-mcp-config",
      "--disable-slash-commands",
      "--no-session-persistence",
      "--output-format", "stream-json",
      "--verbose",
      "--include-partial-messages",
    ],
    { cwd: args.cwd, env: childEnv(), stdio: ["pipe", "pipe", "pipe"], windowsHide: true },
  );

  let timedOut = false;
  let spawnError: NodeJS.ErrnoException | undefined;
  let stderr = "";
  const kill = () => child.kill();
  const timer = setTimeout(() => {
    timedOut = true;
    kill();
  }, args.timeoutMs);
  args.signal?.addEventListener("abort", kill, { once: true });
  child.on("error", (e) => {
    spawnError = e;
  });
  child.stderr.on("data", (d: Buffer) => {
    if (stderr.length < 4000) stderr += d.toString("utf8");
  });
  child.stdin.on("error", () => undefined); // process may exit before reading stdin
  child.stdin.end(args.stdin, "utf8");

  let failure = "";
  let gotText = false;
  try {
    const lines = createInterface({ input: child.stdout, crlfDelay: Infinity });
    for await (const line of lines) {
      const parsed = safeParseLine(line);
      if (!parsed) continue;
      const delta = parsed.event?.delta;
      if (parsed.type === "stream_event" && parsed.event?.type === "content_block_delta" && delta?.type === "text_delta" && delta.text) {
        gotText = true;
        yield delta.text;
      } else if (parsed.type === "result" && parsed.is_error) {
        failure = parsed.result ?? "";
      }
    }
    // The stream ended: wait for the exit code so stderr is complete.
    const code = await new Promise<number | null>((resolve) => {
      if (child.exitCode !== null) resolve(child.exitCode);
      else child.once("close", resolve);
    });

    if (args.signal?.aborted) throw args.signal.reason ?? new Error("aborted");
    if (spawnError) {
      throw new AiUnavailableError(
        spawnError.code === "ENOENT"
          ? "Claude CLI is not installed or not on PATH (set CLAUDE_CLI_BIN)"
          : `Claude CLI could not start: ${spawnError.message}`,
        { cause: spawnError },
      );
    }
    if (timedOut) throw new AiUnavailableError(`Claude CLI timed out after ${Math.round(args.timeoutMs / 1000)} s`);
    if (failure || (code !== 0 && !gotText)) {
      throw new AiUnavailableError(describeFailure(failure || stderr));
    }
  } finally {
    clearTimeout(timer);
    args.signal?.removeEventListener("abort", kill);
    if (child.exitCode === null) child.kill();
  }
}

function safeParseLine(line: string): z.infer<typeof streamLineSchema> | null {
  if (!line.startsWith("{")) return null;
  try {
    const parsed = streamLineSchema.safeParse(JSON.parse(line));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
