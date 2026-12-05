/**
 * The real sources of Le fil. Every feed below was fetched with curl (generic User-Agent) and returned a valid feed with
 * items from the last 30 days (see docs/engine/feed-sources.md for the dated check). Add a source only after the same check.
 * Each source has a kindHint so a run yields a mix (quotas in select.ts), not only news.
 */
import type { FeedSource, KindHint } from "./types";

const MARKETING = ["marketing"];

/** Identifies us politely; no personal information. */
export const FEED_USER_AGENT = "VCA-feed-bot/0.1 (educational demo; reads public feeds)";

/** Window used by the two API sources. */
export const HN_WINDOW_DAYS = 14;
export const GITHUB_WINDOW_DAYS = 30;

type Lang = "fr" | "en";
type Trust = 1 | 2 | 3;

const feed =
  (kind: "rss" | "atom") =>
  (id: string, name: string, url: string, lang: Lang, trust: Trust, kindHint: KindHint): FeedSource => ({
    id,
    name,
    kind,
    url,
    lang,
    fieldIds: MARKETING,
    trust,
    kindHint,
  });
const rss = feed("rss");
const atom = feed("atom");

const youtube = (id: string, name: string, channelId: string, lang: Lang, trust: Trust): FeedSource =>
  atom(id, name, `https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`, lang, trust, "video");

export const RSS_SOURCES: FeedSource[] = [
  // News sites (English)
  rss("martech", "MarTech", "https://martech.org/feed/", "en", 3, "news"),
  rss("marketing-dive", "Marketing Dive", "https://www.marketingdive.com/feeds/news/", "en", 3, "news"),
  rss("social-media-today", "Social Media Today", "https://www.socialmediatoday.com/feeds/news/", "en", 3, "news"),
  rss("search-engine-journal", "Search Engine Journal", "https://www.searchenginejournal.com/feed/", "en", 3, "news"),
  rss("google-ads-commerce", "Google Ads & Commerce", "https://blog.google/products/ads-commerce/rss/", "en", 3, "tool"),
  rss("marketing-ai-institute", "Marketing AI Institute", "https://www.marketingaiinstitute.com/blog/rss.xml", "en", 3, "skill"),
  // How-to blogs (English)
  rss("hubspot-marketing", "HubSpot Marketing Blog", "https://blog.hubspot.com/marketing/rss.xml", "en", 2, "skill"),
  rss("sprout-social", "Sprout Social", "https://sproutsocial.com/insights/feed/", "en", 2, "skill"),
  rss("social-media-examiner", "Social Media Examiner", "https://www.socialmediaexaminer.com/feed/", "en", 2, "skill"),
  rss("ahrefs", "Ahrefs Blog", "https://ahrefs.com/blog/feed/", "en", 2, "skill"),
  rss("copyblogger", "Copyblogger", "https://copyblogger.com/feed/", "en", 2, "skill"),
  rss("buffer", "Buffer", "https://buffer.com/resources/rss/", "en", 2, "skill"),
  // B2B growth newsletters
  rss("growth-unhinged", "Growth Unhinged (Kyle Poyar)", "https://www.growthunhinged.com/feed", "en", 2, "project"),
  rss("elena-verna", "Elena Verna", "https://www.elenaverna.com/feed", "en", 2, "skill"),
  // Tools
  atom("product-hunt", "Product Hunt", "https://www.producthunt.com/feed", "en", 1, "tool"),
  rss("zapier", "Zapier Blog", "https://zapier.com/blog/feeds/latest/", "en", 2, "tool"),
  // French
  rss("blog-du-moderateur", "Le Blog du Modérateur", "https://www.blogdumoderateur.com/feed/", "fr", 3, "news"),
  rss("journal-du-cm", "Journal du Community Manager", "https://www.journalducm.com/feed/", "fr", 3, "skill"),
  rss("abondance", "Abondance", "https://www.abondance.com/feed/", "fr", 3, "news"),
  rss("siecle-digital", "Siècle Digital", "https://siecledigital.fr/feed/", "fr", 2, "news"),
  rss("maddyness", "Maddyness", "https://www.maddyness.com/feed/", "fr", 2, "news"),
  rss("webmarketing-com", "Webmarketing & co'm", "https://www.webmarketing-com.com/feed", "fr", 2, "skill"),
  rss("e-marketing", "E-marketing.fr", "https://www.e-marketing.fr/rss", "fr", 2, "news"),
  rss("cb-news", "CB News", "https://www.cbnews.fr/rss.xml", "fr", 2, "project"),
  rss("frenchweb", "FrenchWeb", "https://www.frenchweb.fr/feed", "fr", 1, "news"),
  // Videos (YouTube channel feeds; Shorts are skipped by the parser)
  youtube("yt-google-search-central", "Google Search Central (YouTube)", "UCWf2ZlNsCGDS89VBF_awNvA", "en", 3),
  youtube("yt-hubspot-marketing", "HubSpot Marketing (YouTube)", "UCVeuau7DLrg7zlAjxxDbdww", "en", 2),
  youtube("yt-semrush", "Semrush (YouTube)", "UCj7v9UM1aGx6GR-nsY-9u8w", "en", 2),
  youtube("yt-ahrefs", "Ahrefs (YouTube)", "UCWquNQV8Y0_defMKnGKrFOQ", "en", 2),
  youtube("yt-social-media-examiner", "Social Media Examiner (YouTube)", "UCS3lFRhXKfCZ8FvRqPjy9NA", "en", 2),
  // Podcasts
  rss("marketing-over-coffee", "Marketing Over Coffee", "https://www.marketingovercoffee.com/feed/", "en", 2, "podcast"),
  rss("exit-five", "The Exit Five Podcast", "https://feeds.transistor.fm/exit-five-podcast", "en", 2, "podcast"),
  rss("podcast-du-marketing", "Le Podcast du Marketing", "https://feed.ausha.co/b59E1Ual12P1", "fr", 2, "podcast"),
  rss("cafe-du-market", "Le café du market'", "https://feed.ausha.co/w0g6zhg7OpOD", "fr", 2, "podcast"),
  // Discussions (community Q&A)
  atom("webmasters-se", "Webmasters Stack Exchange", "https://webmasters.stackexchange.com/feeds", "en", 1, "discussion"),
  rss("devto-marketing", "DEV Community · #marketing", "https://dev.to/feed/tag/marketing", "en", 1, "discussion"),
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
    kindHint: "discussion",
  }));
  const gh: FeedSource[] = GITHUB_QUERIES.map((q) => ({
    id: "github",
    name: "GitHub",
    kind: "github-search",
    url: githubUrl(q, ghSince),
    lang: "en",
    fieldIds: MARKETING,
    trust: 1,
    kindHint: "repo",
  }));
  return [...hn, ...gh];
}

/** Every fetch target (Hacker News and GitHub appear once per query, with the same id). */
export function allSources(now: Date = new Date()): FeedSource[] {
  return [...RSS_SOURCES, ...buildApiSources(now)];
}

/** One entry per source id (for lookups by id). */
export function sourcesById(now: Date = new Date()): Map<string, FeedSource> {
  return new Map(allSources(now).map((s) => [s.id, s]));
}
