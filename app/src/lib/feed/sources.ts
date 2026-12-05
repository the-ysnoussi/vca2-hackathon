/**
 * The real sources of Le fil. Every RSS entry below was fetched with curl and returned valid RSS with items
 * from the last days (see docs/engine/feed-sources.md for the dated check). Add a source only after the same check.
 */
import type { FeedSource } from "./types";

const MARKETING = ["marketing"];

/** Identifies us politely; no personal information. */
export const FEED_USER_AGENT = "VCA-feed-bot/0.1 (educational demo; reads public feeds)";

/** Window used by the two API sources. */
export const HN_WINDOW_DAYS = 14;
export const GITHUB_WINDOW_DAYS = 30;

const rss = (id: string, name: string, url: string, lang: "fr" | "en", trust: 1 | 2 | 3): FeedSource => ({
  id,
  name,
  kind: "rss",
  url,
  lang,
  fieldIds: MARKETING,
  trust,
});

export const RSS_SOURCES: FeedSource[] = [
  rss("martech", "MarTech", "https://martech.org/feed/", "en", 3),
  rss("marketing-dive", "Marketing Dive", "https://www.marketingdive.com/feeds/news/", "en", 3),
  rss("social-media-today", "Social Media Today", "https://www.socialmediatoday.com/feeds/news/", "en", 3),
  rss("search-engine-journal", "Search Engine Journal", "https://www.searchenginejournal.com/feed/", "en", 3),
  rss("google-ads-commerce", "Google Ads & Commerce", "https://blog.google/products/ads-commerce/rss/", "en", 3),
  rss("marketing-ai-institute", "Marketing AI Institute", "https://www.marketingaiinstitute.com/blog/rss.xml", "en", 3),
  rss("hubspot-marketing", "HubSpot Marketing Blog", "https://blog.hubspot.com/marketing/rss.xml", "en", 2),
  rss("sprout-social", "Sprout Social", "https://sproutsocial.com/insights/feed/", "en", 2),
  rss("social-media-examiner", "Social Media Examiner", "https://www.socialmediaexaminer.com/feed/", "en", 2),
  rss("ahrefs", "Ahrefs Blog", "https://ahrefs.com/blog/feed/", "en", 2),
  rss("blog-du-moderateur", "Le Blog du Modérateur", "https://www.blogdumoderateur.com/feed/", "fr", 3),
  rss("journal-du-cm", "Journal du Community Manager", "https://www.journalducm.com/feed/", "fr", 3),
  rss("abondance", "Abondance", "https://www.abondance.com/feed/", "fr", 3),
  rss("siecle-digital", "Siècle Digital", "https://siecledigital.fr/feed/", "fr", 2),
  rss("maddyness", "Maddyness", "https://www.maddyness.com/feed/", "fr", 2),
];

const HN_QUERIES = ["marketing", "LinkedIn", "SEO", "content marketing", "AI marketing", "generative engine optimization"];

function hnUrl(query: string, sinceSeconds: number): string {
  const params = new URLSearchParams({
    query,
    tags: "story",
    numericFilters: `created_at_i>${sinceSeconds},points>=20`,
    hitsPerPage: "15",
  });
  return `https://hn.algolia.com/api/v1/search?${params.toString()}`;
}

const GITHUB_QUERIES = [
  "marketing automation llm",
  "content marketing llm",
  "seo content generation llm",
  "linkedin post generator ai",
];

function githubUrl(query: string, pushedSince: string): string {
  const params = new URLSearchParams({
    q: `${query} pushed:>${pushedSince} stars:>20`,
    sort: "stars",
    order: "desc",
    per_page: "10",
  });
  return `https://api.github.com/search/repositories?${params.toString()}`;
}

/** The API sources are built per run because their windows move with the date. */
export function buildApiSources(now: Date = new Date()): FeedSource[] {
  const hnSince = Math.floor((now.getTime() - HN_WINDOW_DAYS * 86_400_000) / 1000);
  const ghSince = new Date(now.getTime() - GITHUB_WINDOW_DAYS * 86_400_000).toISOString().slice(0, 10);
  const hn: FeedSource[] = HN_QUERIES.map((q) => ({
    // one followable source for all queries (also caps HN items per run, for variety)
    id: "hacker-news",
    name: "Hacker News",
    kind: "hn-algolia",
    url: hnUrl(q, hnSince),
    lang: "en",
    fieldIds: MARKETING,
    trust: 1,
  }));
  const gh: FeedSource[] = GITHUB_QUERIES.map((q) => ({
    id: "github",
    name: "GitHub",
    kind: "github-search",
    url: githubUrl(q, ghSince),
    lang: "en",
    fieldIds: MARKETING,
    trust: 1,
  }));
  return [...hn, ...gh];
}

export function allSources(now: Date = new Date()): FeedSource[] {
  return [...RSS_SOURCES, ...buildApiSources(now)];
}
