/**
 * The daily intake, shared by the cron route (/api/cron/feed) and scripts/ingest-feed.ts:
 * collectCandidates (fetch → select → enrich thin excerpts) then editCandidates (AI or light mode).
 * Writing the items is the caller's job (store, Postgres or ingested.json). No `server-only` import: scripts run it too.
 */
import { getAiProvider } from "../ai";
import type { FeedItem } from "../types";
import { editAll, itemsFromOutcomes, toLightItem } from "./edit";
import { fetchAll, fetchArticleExcerpt, fetchMetaDescription, urlKey } from "./fetch";
import { hintMix, selectEntries, type SelectedEntry } from "./select";
import { DEFAULT_FIELD_ID } from "./profiles";
import { sourcesForField } from "./sources";
import type { KindHint } from "./types";

export type IntakeMode = "ai" | "light";

export interface SourceReport {
  id: string;
  name: string;
  kindHint: KindHint;
  /** "ok", or the error of the first failing request */
  status: string;
  fetched: number;
  selected: number;
  newest: string | null;
}

export interface Candidates {
  selected: SelectedEntry[];
  sources: SourceReport[];
  fetched: number;
  /** selected entries per kind hint, before editing */
  hintMix: Record<string, number>;
}

export interface CollectOptions {
  /** field to collect for (default marketing): only its sources are fetched, quotas and dedupe stay inside it */
  fieldId?: string;
  limit: number;
  /** source URLs already in the feed (any form: compared with urlKey) */
  existingUrls?: Iterable<string | null>;
  now?: Date;
  fetchTimeoutMs?: number;
  /** time allowed to read article pages for thin excerpts */
  enrichTimeoutMs?: number;
}

const THIN_EXCERPT = 350;

function reportSources(results: Awaited<ReturnType<typeof fetchAll>>, selected: SelectedEntry[]): SourceReport[] {
  const byId = new Map<string, SourceReport>();
  for (const r of results) {
    const newest = r.entries.map((e) => e.publishedAt).sort().at(-1)?.slice(0, 10) ?? null;
    const prev = byId.get(r.source.id);
    if (!prev) {
      byId.set(r.source.id, {
        id: r.source.id,
        name: r.source.name,
        kindHint: r.source.kindHint,
        status: r.error ? `FAIL ${r.error}` : "ok",
        fetched: r.entries.length,
        selected: 0,
        newest,
      });
      continue;
    }
    // API sources run one request per query under one id
    prev.fetched += r.entries.length;
    if (r.error && prev.status === "ok") prev.status = `FAIL ${r.error}`;
    if (newest && (!prev.newest || newest > prev.newest)) prev.newest = newest;
  }
  for (const s of selected) {
    const report = byId.get(s.source.id);
    if (report) report.selected++;
  }
  return [...byId.values()];
}

/** Gives the editor real text: HN entries have none (read the page's meta description), many RSS teasers are one line. */
async function enrich(selected: SelectedEntry[], timeoutMs: number): Promise<void> {
  await Promise.all(
    selected.map(async (s) => {
      if (s.source.kind === "hn-algolia" && !s.entry.excerpt) {
        s.entry.excerpt = await fetchMetaDescription(s.entry.url, timeoutMs);
      }
      if (s.entry.excerpt.length < THIN_EXCERPT && s.source.kind !== "github-search") {
        const fuller = await fetchArticleExcerpt(s.entry.url, timeoutMs);
        if (fuller.length > s.entry.excerpt.length) s.entry.excerpt = fuller;
      }
    }),
  );
}

export async function collectCandidates(opts: CollectOptions): Promise<Candidates> {
  const now = opts.now ?? new Date();
  const fieldId = opts.fieldId ?? DEFAULT_FIELD_ID;
  const sources = sourcesForField(fieldId, now);
  const sourceMap = new Map(sources.map((s) => [s.id, s]));
  const results = await fetchAll(sources, 8, opts.fetchTimeoutMs);
  const entries = results.flatMap((r) => r.entries);
  const existingUrlKeys = new Set([...(opts.existingUrls ?? [])].filter((u): u is string => Boolean(u)).map(urlKey));

  const picked = selectEntries(entries, sourceMap, { now, total: opts.limit, existingUrlKeys, fieldId });
  await enrich(picked, opts.enrichTimeoutMs ?? 10_000);
  // Without any text the editor can only drop an entry: don't spend a call on it.
  const selected = picked.filter((s) => s.entry.excerpt.length > 0);
  return { selected, sources: reportSources(results, selected), fetched: entries.length, hintMix: hintMix(selected) };
}

export interface EditOptions {
  mode: IntakeMode;
  /** AI mode: stops starting new edits when aborted (time budget) */
  signal?: AbortSignal;
  concurrency?: number;
  /** AI mode: entries the AI could not edit (failure, time budget) are kept in light mode instead of lost */
  lightFallback?: boolean;
}

export interface EditReport {
  mode: IntakeMode;
  items: FeedItem[];
  prompts: number;
  dropped: Array<{ url: string; reason: string }>;
  failed: Array<{ url: string; error: string }>;
  lightFallbacks: number;
}

export async function editCandidates(selected: SelectedEntry[], opts: EditOptions): Promise<EditReport> {
  if (opts.mode === "light") {
    const items = selected.map(toLightItem).filter((i): i is FeedItem => i !== null);
    const dropped = selected
      .filter((s) => !items.some((i) => i.sourceUrl === s.entry.url))
      .map((s) => ({ url: s.entry.url, reason: "extrait trop court ou peu pertinent" }));
    return { mode: "light", items, prompts: 0, dropped, failed: [], lightFallbacks: 0 };
  }

  const outcomes = await editAll(selected, opts.concurrency ?? 2, opts.signal);
  const items = itemsFromOutcomes(outcomes);
  const dropped: EditReport["dropped"] = [];
  const failed: EditReport["failed"] = [];
  let lightFallbacks = 0;
  for (const o of outcomes) {
    if (o.status === "dropped") dropped.push({ url: o.url, reason: o.reason });
    if (o.status !== "failed") continue;
    failed.push({ url: o.selected.entry.url, error: o.error });
    const light = opts.lightFallback ? toLightItem(o.selected) : null;
    if (light) {
      items.push(light);
      lightFallbacks++;
    }
  }
  return { mode: "ai", items, prompts: items.filter((i) => i.id.startsWith("feed-ing-p-")).length, dropped, failed, lightFallbacks };
}

/** True when the configured AI provider can be built (key present, not claude-cli on Vercel…). */
export function aiConfigured(): boolean {
  try {
    getAiProvider();
    return true;
  } catch {
    return false;
  }
}

export function kindMix(items: FeedItem[]): Record<string, number> {
  const mix: Record<string, number> = {};
  for (const item of items) mix[item.kind] = (mix[item.kind] ?? 0) + 1;
  return mix;
}
