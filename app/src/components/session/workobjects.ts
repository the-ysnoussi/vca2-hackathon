import type { WorkObject } from "@/lib/types";

/** Deterministic PRNG (mulberry32) so the shuffled order is the same on server and client. */
function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** A shuffle seeded by the ids; never returns the correct order itself. */
export function seededShuffle(ids: string[]): string[] {
  const rand = seeded(hash(ids.join("|")));
  const out = [...ids];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  if (out.length > 1 && out.every((id, i) => id === ids[i])) out.push(out.shift() as string);
  return out;
}

/** What the learner holds before touching anything. */
export function defaultSelection(object: WorkObject): string[] {
  return object.kind === "order" ? seededShuffle(object.items.map((i) => i.id)) : [];
}

/** The answer the object itself holds, used to draw the revealed state after a reload. */
export function correctSelection(object: WorkObject): string[] {
  switch (object.kind) {
    case "flag":
      return object.sentences.filter((s) => s.flawed).map((s) => s.id);
    case "compare":
      return [object.better];
    case "order":
      return object.items.map((i) => i.id);
    case "ai-answer":
      return object.variants.filter((v) => v.cited).map((v) => v.id);
  }
}

export function canVerify(object: WorkObject, selection: string[]): boolean {
  return object.kind === "flag" || object.kind === "order" || selection.length === 1;
}

export interface Segment {
  text: string;
  mark: boolean;
}

const normalize = (word: string) =>
  word
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^\p{L}\p{N}]/gu, "");

/** Marks the runs (4 words or more) of `answer` that were lifted from `source`. */
export function highlightQuoted(answer: string, source: string): Segment[] {
  const parts = answer.split(/(\s+)/).filter((p) => p !== "");
  const isSpace = (p: string) => /^\s+$/.test(p);
  const wordPart: number[] = [];
  parts.forEach((p, i) => {
    if (!isSpace(p)) wordPart.push(i);
  });
  const a = wordPart.map((i) => normalize(parts[i]));
  const v = source.split(/\s+/).filter(Boolean).map(normalize);
  const marked: boolean[] = a.map(() => false);

  for (let round = 0; round < 8; round++) {
    let best = 0;
    let bestEnd = -1;
    let prev: number[] = new Array(v.length + 1).fill(0);
    for (let i = 1; i <= a.length; i++) {
      const cur: number[] = new Array(v.length + 1).fill(0);
      for (let j = 1; j <= v.length; j++) {
        if (a[i - 1] !== "" && a[i - 1] === v[j - 1] && !marked[i - 1]) {
          cur[j] = prev[j - 1] + 1;
          if (cur[j] > best) {
            best = cur[j];
            bestEnd = i;
          }
        }
      }
      prev = cur;
    }
    if (best < 4) break;
    for (let k = bestEnd - best; k < bestEnd; k++) marked[k] = true;
  }

  const partMark = parts.map(() => false);
  wordPart.forEach((partIndex, w) => {
    partMark[partIndex] = marked[w];
  });
  parts.forEach((p, i) => {
    if (isSpace(p)) {
      const w = wordPart.findIndex((idx) => idx > i);
      partMark[i] = w > 0 && marked[w] && marked[w - 1];
    }
  });

  const segments: Segment[] = [];
  parts.forEach((p, i) => {
    const last = segments[segments.length - 1];
    if (last && last.mark === partMark[i]) last.text += p;
    else segments.push({ text: p, mark: partMark[i] });
  });
  return segments;
}

/** Props shared by the four work objects. `selection` is controlled by the stage; `revealed` shows the answers. */
export interface ObjectProps<T extends WorkObject> {
  object: T;
  selection: string[];
  onChange: (selection: string[]) => void;
  revealed: boolean;
}
