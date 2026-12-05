// STUB (wave 2.0). C3 replaces this file: the provider that runs the local `claude` program (`claude -p`).
import type { AiProvider } from "./index";

export function createClaudeCliProvider(opts: { model: string; bin?: string }): AiProvider {
  void opts;
  throw new Error("not implemented: C3 (claude-cli provider)");
}
