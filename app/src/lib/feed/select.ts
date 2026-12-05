/**
 * Picks what is worth the editor's time: fresh, on-topic for a marketing team, deduplicated, ranked, capped.
 * Pure functions (no I/O) so they are easy to reason about.
 */
import type { FeedSource, RawFeedEntry } from "./types";

export interface SelectOptions {
  now?: Date;
  maxAgeDays?: number; // default 21
  perSourceCap?: number; // default 4
  total?: number; // default 30
}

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

function matchesField(entry: RawFeedEntry): boolean {
  const haystack = ` ${entry.title} ${entry.excerpt.slice(0, 600)} `.toLowerCase();
  return FIELD_TERMS.some((term) => haystack.includes(term));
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

/** Jaccard similarity on word sets: ≥ 0.8 means "same headline, lightly reworded". */
function similar(a: Set<string>, b: Set<string>): boolean {
  if (a.size === 0 || b.size === 0) return false;
  let shared = 0;
  for (const word of a) if (b.has(word)) shared++;
  return shared / (a.size + b.size - shared) >= 0.8;
}

function scoreEntry(entry: RawFeedEntry, source: FeedSource, now: Date): number {
  const ageDays = Math.max(0, (now.getTime() - new Date(entry.publishedAt).getTime()) / 86_400_000);
  const recency = 1 / (1 + ageDays / 7);
  const popularity = entry.score ? 1 + Math.log10(1 + entry.score) / 2 : 1;
  const hasExcerpt = entry.excerpt.length >= 80 ? 1 : 0.6; // the editor can only work from an excerpt
  return source.trust * recency * popularity * hasExcerpt;
}

export interface SelectedEntry {
  entry: RawFeedEntry;
  source: FeedSource;
  rank: number;
}

export function selectEntries(
  entries: RawFeedEntry[],
  sources: Map<string, FeedSource>,
  opts: SelectOptions = {},
): SelectedEntry[] {
  const now = opts.now ?? new Date();
  const maxAge = (opts.maxAgeDays ?? 21) * 86_400_000;
  const perSource = opts.perSourceCap ?? 4;
  const total = opts.total ?? 30;

  const fresh = entries.filter((e) => {
    const age = now.getTime() - new Date(e.publishedAt).getTime();
    return age <= maxAge && age >= -86_400_000 && sources.has(e.sourceId);
  });

  const ranked = fresh
    .filter(matchesField)
    .map((entry) => {
      const source = sources.get(entry.sourceId) as FeedSource;
      return { entry, source, rank: scoreEntry(entry, source, now) };
    })
    .sort((a, b) => b.rank - a.rank);

  // Round-robin over sources (best entry of each, then second best...) so that a few high-trust blogs cannot fill the
  // whole quota and crowd out the French sources, Hacker News and GitHub.
  // The API queries of one kind share a quota ("hn", "github"), not one per query.
  const quotaKey = (s: FeedSource): string => (s.kind === "hn-algolia" || s.kind === "github-search" ? s.kind : s.id);
  const queues = new Map<string, SelectedEntry[]>();
  for (const item of ranked) {
    const key = quotaKey(item.source);
    queues.set(key, [...(queues.get(key) ?? []), item]);
  }
  const orderedQueues = [...queues.values()].sort((a, b) => b[0].rank - a[0].rank);

  const seenUrls = new Set<string>();
  const kept: Array<SelectedEntry & { tokens: Set<string> }> = [];
  for (let round = 0; round < perSource && kept.length < total; round++) {
    for (const queue of orderedQueues) {
      if (kept.length >= total) break;
      // take the next entry of this source that is not a duplicate
      while (queue.length > 0) {
        const item = queue.shift() as SelectedEntry;
        const tokens = tokenSet(item.entry.title);
        if (seenUrls.has(item.entry.url) || kept.some((k) => similar(k.tokens, tokens))) continue;
        seenUrls.add(item.entry.url);
        kept.push({ ...item, tokens });
        break;
      }
    }
  }
  kept.sort((a, b) => b.rank - a.rank);
  return kept.map(({ entry, source, rank }) => ({ entry, source, rank }));
}
