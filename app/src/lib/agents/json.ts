/** Helpers to pull a JSON value out of a model reply and validate it. No server-only import (scripts use it). */
import type { ZodType } from "zod";

/** Finds the first balanced {…} or […] in `text`, skipping braces inside strings. Returns the slice or null. */
function firstBalanced(text: string): string | null {
  for (let start = 0; start < text.length; start += 1) {
    const open = text[start];
    if (open !== "{" && open !== "[") continue;
    const end = balancedEnd(text, start);
    if (end >= 0) return text.slice(start, end + 1);
  }
  return null;
}

function balancedEnd(text: string, start: number): number {
  const stack: string[] = [];
  let inString = false;
  let escaped = false;
  for (let i = start; i < text.length; i += 1) {
    const ch = text[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') inString = true;
    else if (ch === "{") stack.push("}");
    else if (ch === "[") stack.push("]");
    else if (ch === "}" || ch === "]") {
      if (stack.pop() !== ch) return -1;
      if (stack.length === 0) return i;
    }
  }
  return -1;
}

/** Parsed JSON from a reply (```json fences, prose before/after tolerated), or undefined when none parses. */
export function extractJson(text: string): unknown {
  const candidates: string[] = [];
  const fence = /```(?:json)?\s*([\s\S]*?)```/gi;
  for (let m = fence.exec(text); m; m = fence.exec(text)) candidates.push(m[1]);
  candidates.push(text);
  for (const candidate of candidates) {
    const trimmed = candidate.trim();
    for (const source of [trimmed, firstBalanced(trimmed)]) {
      if (!source) continue;
      try {
        return JSON.parse(source);
      } catch {
        // try the next candidate
      }
    }
  }
  return undefined;
}

export type ParseResult<T> = { ok: true; value: T } | { ok: false; error: string };

/** Extracts JSON from `text` and validates it; the error is a readable string to send back to the model. */
export function parseWithSchema<T>(text: string, schema: ZodType<T>): ParseResult<T> {
  const json = extractJson(text);
  if (json === undefined) return { ok: false, error: "Aucun JSON valide trouvé dans la réponse." };
  const result = schema.safeParse(json);
  if (result.success) return { ok: true, value: result.data };
  const issues = result.error.issues.map((i) => `${i.path.join(".") || "(racine)"} : ${i.message}`);
  return { ok: false, error: issues.join(" ; ") };
}
