/**
 * Picks what is worth the editor's time: fresh, on-topic for a marketing team, deduplicated, ranked, balanced by kind, capped.
 * Pure functions (no I/O) so they are easy to reason about.
 */
import { urlKey } from "./fetch";
import type { FeedSource, KindHint, RawFeedEntry } from "./types";

export interface SelectOptions {
  now?: Date;
  maxAgeDays?: number; // default 21
  perSourceCap?: number; // default 3
  total?: number; // default 30
  /** urlKey() of articles already in the feed: never selected again */
  existingUrlKeys?: Set<string>;
}

/** A run is a mix: at most these shares (news, and the formats that come in bulk)… */
export const MAX_HINT_SHARE: Partial<Record<KindHint, number>> = { news: 0.4, video: 0.2, podcast: 0.15, discussion: 0.15 };
/** …and at least these, when the sources have them. */
export const KIND_MINIMUMS: ReadonlyArray<{ label: string; hints: KindHint[]; min: number }> = [
  { label: "tool", hints: ["tool"], min: 2 },
  { label: "skill", hints: ["skill"], min: 2 },
  { label: "repo", hints: ["repo"], min: 1 },
  { label: "video/podcast", hints: ["video", "podcast"], min: 1 },
  { label: "discussion", hints: ["discussion"], min: 1 },
];

/** Terms a marketing team of a consulting firm cares about (matched as lowercase substrings or word starts). */
const FIELD_TERMS = [
  // strategy and content
  "marketing", "content", "contenu", "copywriting", "rédaction", "newsletter", "e-mail", "email", "blog", "storytelling",
  "thought leadership", "b2b", "lead", "prospect", "funnel", "entonnoir", "brand", "marque", "campagne", "campaign",
  // channels
  "linkedin", "social media", "réseaux sociaux", "reseaux sociaux", "community", "instagram", "youtube", "tiktok", "facebook",
  "x (twitter)", "threads", "bluesky", "podcast", "webinar", "webinaire", "event", "événement", "evenement", "salon",
  // search and answer engines
  "seo", "sem", "référencement", "referencement", "search", "google", "serp", "geo ", "generative engine", "ai overview",
  "ai mode", "chatgpt", "perplexity", "gemini", "llm", "claude", "copilot",
  // ai and martech
  "ai ", " ia ", "ia ", "intelligence artificielle", "artificial intelligence", "generative", "générative", "agent", "automation",
  "automatisation", "martech", "crm", "hubspot", "analytics", "attribution", "measurement", "mesure", "roi", "kpi", "dashboard",
  "personalization", "personnalisation", "cdp", "consent", "cookie", "rgpd", "gdpr", "privacy", "ads", "publicité", "advertising",
  "influence", "creator", "créateur", "ugc", "pr ", "relations presse", "communication", "engagement", "audience", "conversion",
];

/** The field terms an entry mentions (title + start of the excerpt). Empty = off-topic. */
export function fieldHits(entry: RawFeedEntry): string[] {
  const haystack = ` ${entry.title} ${entry.excerpt.slice(0, 600)} `.toLowerCase();
  return FIELD_TERMS.filter((term) => haystack.includes(term)).map((t) => t.trim());
}

export function normalizeTitle(title: string): string {
  return title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenSet(title: string): Set<string> {
  return new Set(normalizeTitle(title).split(" ").filter((w) => w.length > 2));
}

/** Same story: title-word Jaccard ≥ 0.5. Very short titles must match exactly (too few words to judge overlap). */
function sameStory(a: Set<string>, b: Set<string>): boolean {
  if (a.size === 0 || b.size === 0) return false;
  let shared = 0;
  for (const word of a) if (b.has(word)) shared++;
  if (Math.min(a.size, b.size) < 3) return shared === a.size && shared === b.size;
  return shared / (a.size + b.size - shared) >= 0.5;
}

function scoreEntry(entry: RawFeedEntry, source: FeedSource, now: Date): number {
  const ageDays = Math.max(0, (now.getTime() - new Date(entry.publishedAt).getTime()) / 86_400_000);
  const recency = 1 / (1 + ageDays / 7);
  const popularity = entry.score ? 1 + Math.log10(1 + entry.score) / 4 : 1;
  const hasExcerpt = entry.excerpt.length >= 80 ? 1 : 0.6; // the editor can only work from an excerpt
  return source.trust * recency * popularity * hasExcerpt;
}

export interface SelectedEntry {
  entry: RawFeedEntry;
  source: FeedSource;
  rank: number;
}

/**
 * Near-duplicates across and within sources (same canonical URL path, or same story by title): keep the higher-trust one,
 * then the better ranked. Also drops anything already in the feed.
 */
export function dedupe(ranked: SelectedEntry[], existingUrlKeys: Set<string> = new Set()): SelectedEntry[] {
  const byTrust = [...ranked].sort((a, b) => b.source.trust - a.source.trust || b.rank - a.rank);
  const seenUrls = new Set(existingUrlKeys);
  const kept: Array<{ item: SelectedEntry; tokens: Set<string> }> = [];
  for (const item of byTrust) {
    const key = urlKey(item.entry.url);
    const tokens = tokenSet(item.entry.title);
    if (seenUrls.has(key) || kept.some((k) => sameStory(k.tokens, tokens))) continue;
    seenUrls.add(key);
    kept.push({ item, tokens });
  }
  return kept.map((k) => k.item).sort((a, b) => b.rank - a.rank);
}

/** Fills the kind minimums first, then round-robins over sources (variety), never letting a hint pass its MAX_HINT_SHARE. */
function balance(candidates: SelectedEntry[], total: number, perSource: number): SelectedEntry[] {
  const queues = new Map<string, SelectedEntry[]>();
  for (const item of candidates) queues.set(item.source.id, [...(queues.get(item.source.id) ?? []), item]);
  const takenBySource = new Map<string, number>();
  const takenByHint = new Map<KindHint, number>();
  const picked: SelectedEntry[] = [];
  // at least 1, so a small run can still hold one video or one discussion
  const hintRoom = (hint: KindHint): boolean => {
    const share = MAX_HINT_SHARE[hint];
    return share === undefined || (takenByHint.get(hint) ?? 0) < Math.max(1, Math.floor(total * share));
  };

  const canTake = (q: SelectedEntry[]): boolean =>
    q.length > 0 && (takenBySource.get(q[0].source.id) ?? 0) < perSource && hintRoom(q[0].source.kindHint);
  const take = (q: SelectedEntry[]): void => {
    const item = q.shift() as SelectedEntry;
    picked.push(item);
    takenBySource.set(item.source.id, (takenBySource.get(item.source.id) ?? 0) + 1);
    takenByHint.set(item.source.kindHint, (takenByHint.get(item.source.kindHint) ?? 0) + 1);
  };
  // queues whose next entry is best first, recomputed each round
  const ordered = (filter: (q: SelectedEntry[]) => boolean): SelectedEntry[][] =>
    [...queues.values()].filter((q) => canTake(q) && filter(q)).sort((a, b) => b[0].rank - a[0].rank);

  for (const { hints, min } of KIND_MINIMUMS) {
    let got = picked.filter((p) => hints.includes(p.source.kindHint)).length;
    while (got < min && picked.length < total) {
      const next = ordered((q) => hints.includes(q[0].source.kindHint))[0];
      if (!next) break;
      take(next);
      got++;
    }
  }
  while (picked.length < total) {
    const round = ordered(() => true);
    if (round.length === 0) break;
    for (const q of round) {
      if (picked.length >= total) break;
      if (canTake(q)) take(q);
    }
  }
  return picked.sort((a, b) => b.rank - a.rank);
}

export function selectEntries(
  entries: RawFeedEntry[],
  sources: Map<string, FeedSource>,
  opts: SelectOptions = {},
): SelectedEntry[] {
  const now = opts.now ?? new Date();
  const maxAge = (opts.maxAgeDays ?? 21) * 86_400_000;
  const perSource = opts.perSourceCap ?? 3;
  const total = opts.total ?? 30;

  const ranked = entries
    .filter((e) => {
      const age = now.getTime() - new Date(e.publishedAt).getTime();
      return age <= maxAge && age >= -86_400_000 && sources.has(e.sourceId) && fieldHits(e).length > 0;
    })
    .map((entry) => {
      const source = sources.get(entry.sourceId) as FeedSource;
      return { entry, source, rank: scoreEntry(entry, source, now) };
    });

  return balance(dedupe(ranked, opts.existingUrlKeys), total, perSource);
}

/** How many selected entries per kind hint (for logs and the cron summary). */
export function hintMix(selected: SelectedEntry[]): Record<string, number> {
  const mix: Record<string, number> = {};
  for (const s of selected) mix[s.source.kindHint] = (mix[s.source.kindHint] ?? 0) + 1;
  return mix;
}
