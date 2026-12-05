/**
 * Fetches feeds and APIs and turns them into RawFeedEntry[]. A small, careful RSS 2.0 / Atom parser:
 * feeds here are well-formed WordPress-style XML, so regex over <item> / <entry> blocks is enough and avoids a dependency.
 * Nothing is invented: every field comes from the source.
 */
import { createHash } from "node:crypto";
import { FEED_USER_AGENT } from "./sources";
import type { FeedSource, RawFeedEntry } from "./types";

const TIMEOUT_MS = 10_000;
const MAX_EXCERPT = 1500;
const TRACKING_PARAM = /^(utm_|fbclid$|gclid$|mc_cid$|mc_eid$|ref$|ref_src$|igshid$|_hsenc$|_hsmi$|hsa_|mkt_tok$)/i;

export interface FetchResult {
  source: FeedSource;
  entries: RawFeedEntry[];
  error: string | null;
}

// ---------- text helpers ----------

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", laquo: "«", raquo: "»", hellip: "…",
  ndash: "–", mdash: "—", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", eacute: "é", egrave: "è",
  agrave: "à", ecirc: "ê", ccedil: "ç", euro: "€", copy: "©", middot: "·",
};

export function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, body: string) => {
    if (body[0] === "#") {
      const code = body[1].toLowerCase() === "x" ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
      return Number.isFinite(code) && code > 0 && code < 0x110000 ? String.fromCodePoint(code) : match;
    }
    return NAMED_ENTITIES[body.toLowerCase()] ?? match;
  });
}

/** CDATA content is taken verbatim; anything else has its entities decoded. */
function unwrapCdata(raw: string): string {
  const trimmed = raw.trim();
  const m = /^<!\[CDATA\[([\s\S]*?)\]\]>$/.exec(trimmed);
  return m ? m[1] : decodeEntities(trimmed);
}

export function stripHtml(html: string): string {
  const withoutBlocks = html
    .replace(/<(script|style|figure|svg|iframe)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<\/(p|div|li|h[1-6]|br)\s*>|<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, " ");
  return decodeEntities(withoutBlocks).replace(/\s+/g, " ").trim();
}

function toExcerpt(html: string): string {
  const text = stripHtml(html)
    .replace(/(The post .{0,300}? appeared first on .{0,80}?\.?|Cet article .{0,300}? est apparu en premier sur .{0,80}?\.?)\s*$/i, "")
    .replace(/\s*Discussion\s*\|\s*Link\s*$/i, "") // Product Hunt's trailing links
    .replace(/(\s#[\p{L}\p{N}_]+)+\s*$/u, "") // trailing hashtags (YouTube descriptions)
    .trim();
  return text.length > MAX_EXCERPT ? `${text.slice(0, MAX_EXCERPT - 1).trimEnd()}…` : text;
}

export function canonicalUrl(raw: string): string | null {
  try {
    const url = new URL(raw.trim());
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    for (const key of [...url.searchParams.keys()]) {
      if (TRACKING_PARAM.test(key)) url.searchParams.delete(key);
    }
    url.hash = "";
    return url.toString();
  } catch {
    return null;
  }
}

/** Same story, different tracking: host without www + path without trailing slash, lowercased (YouTube keeps ?v=). */
export function urlKey(raw: string): string {
  try {
    const url = new URL(raw);
    const query = /(^|\.)youtube\.com$/i.test(url.hostname) ? url.search : "";
    return `${url.hostname.replace(/^www\./i, "")}${url.pathname.replace(/\/+$/, "")}${query}`.toLowerCase();
  } catch {
    return raw.toLowerCase();
  }
}

function toIso(value: string | undefined | null): string | null {
  if (!value) return null;
  const date = new Date(value.trim());
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

// ---------- XML helpers ----------

function firstTag(block: string, tag: string): string | null {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, "i");
  const m = re.exec(block);
  return m ? unwrapCdata(m[1]) : null;
}

/** Like firstTag but keeps markup (for HTML bodies we strip ourselves). */
function firstRawTag(block: string, tag: string): string | null {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, "i");
  const m = re.exec(block);
  if (!m) return null;
  const inner = m[1].trim();
  const cdata = /^<!\[CDATA\[([\s\S]*?)\]\]>$/.exec(inner);
  // Non-CDATA bodies are entity-escaped HTML: decode once so the markup can be stripped.
  return cdata ? cdata[1] : decodeEntities(inner);
}

function blocks(xml: string, tag: string): string[] {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>[\\s\\S]*?</${tag}>`, "gi");
  return xml.match(re) ?? [];
}

function atomLink(entry: string): string | null {
  const links = [...entry.matchAll(/<link\b([^>]*)\/?>/gi)].map((m) => m[1]);
  const alt = links.find((attrs) => /rel=["']alternate["']/i.test(attrs)) ?? links.find((attrs) => !/rel=/i.test(attrs));
  const href = alt ? /href=["']([^"']+)["']/i.exec(alt) : null;
  return href ? decodeEntities(href[1]) : null;
}

export function parseFeed(xml: string, sourceId: string): RawFeedEntry[] {
  const isAtom = /<feed[\s>]/i.test(xml.slice(0, 2000)) && !/<rss[\s>]/i.test(xml.slice(0, 2000));
  const entries: RawFeedEntry[] = [];
  for (const block of blocks(xml, isAtom ? "entry" : "item")) {
    const title = firstTag(block, "title");
    const rawLink = isAtom ? atomLink(block) : firstTag(block, "link");
    const url = rawLink ? canonicalUrl(rawLink) : null;
    const publishedAt = toIso(
      isAtom ? (firstTag(block, "published") ?? firstTag(block, "updated")) : (firstTag(block, "pubDate") ?? firstTag(block, "dc:date")),
    );
    if (!title || !url || !publishedAt) continue;
    if (/youtube\.com\/shorts\//i.test(url)) continue; // Shorts carry a hashtag line, nothing to learn from
    const body =
      firstRawTag(block, "description") ??
      firstRawTag(block, "summary") ??
      firstRawTag(block, "content:encoded") ??
      firstRawTag(block, "content") ??
      firstRawTag(block, "media:description") ??
      "";
    const views = /<media:statistics\b[^>]*\bviews="(\d+)"/i.exec(block);
    entries.push({
      sourceId,
      url,
      title: stripHtml(title),
      excerpt: toExcerpt(body),
      publishedAt,
      author: stripHtml(firstTag(block, "dc:creator") ?? firstTag(block, "author") ?? "") || null,
      score: views ? Number(views[1]) : null,
    });
  }
  return entries;
}

// ---------- API sources ----------

interface HnHit {
  title?: string | null;
  url?: string | null;
  points?: number | null;
  created_at?: string | null;
  author?: string | null;
}

export function parseHn(json: unknown, sourceId: string): RawFeedEntry[] {
  const hits = (json as { hits?: HnHit[] } | null)?.hits ?? [];
  const entries: RawFeedEntry[] = [];
  for (const hit of hits) {
    const url = hit.url ? canonicalUrl(hit.url) : null; // text-only posts have no external article: skip
    const publishedAt = toIso(hit.created_at);
    if (!hit.title || !url || !publishedAt) continue;
    entries.push({
      sourceId,
      url,
      title: hit.title,
      excerpt: "", // HN gives no excerpt; the editor must drop what it cannot judge
      publishedAt,
      author: hit.author ?? null,
      score: hit.points ?? null,
    });
  }
  return entries;
}

interface GithubRepo {
  html_url?: string;
  full_name?: string;
  description?: string | null;
  stargazers_count?: number;
  pushed_at?: string;
  topics?: string[];
  owner?: { login?: string };
  fork?: boolean;
  archived?: boolean;
}

export function parseGithub(json: unknown, sourceId: string): RawFeedEntry[] {
  const items = (json as { items?: GithubRepo[] } | null)?.items ?? [];
  const entries: RawFeedEntry[] = [];
  for (const repo of items) {
    const url = repo.html_url ? canonicalUrl(repo.html_url) : null;
    const publishedAt = toIso(repo.pushed_at);
    if (!repo.full_name || !url || !publishedAt || repo.fork || repo.archived || !repo.description) continue;
    const topics = repo.topics?.length ? ` Topics: ${repo.topics.join(", ")}.` : "";
    entries.push({
      sourceId,
      url,
      title: repo.full_name,
      excerpt: `${repo.description.trim()}${topics}`.slice(0, MAX_EXCERPT),
      publishedAt, // last push, not creation: the repo is "active", which is what we rank on
      author: repo.owner?.login ?? null,
      score: repo.stargazers_count ?? null,
    });
  }
  return entries;
}

// ---------- fetching ----------

async function getText(url: string, accept: string, timeoutMs = TIMEOUT_MS): Promise<string> {
  const res = await fetch(url, {
    headers: { "User-Agent": FEED_USER_AGENT, Accept: accept },
    redirect: "follow",
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

export async function fetchSource(source: FeedSource, timeoutMs = TIMEOUT_MS): Promise<FetchResult> {
  try {
    if (source.kind === "rss" || source.kind === "atom") {
      const xml = await getText(source.url, "application/rss+xml, application/atom+xml, application/xml, text/xml", timeoutMs);
      if (!/<(rss|feed)[\s>]/i.test(xml.slice(0, 3000))) throw new Error("not a feed");
      return { source, entries: parseFeed(xml, source.id), error: null };
    }
    const json: unknown = JSON.parse(await getText(source.url, "application/json", timeoutMs));
    const entries = source.kind === "hn-algolia" ? parseHn(json, source.id) : parseGithub(json, source.id);
    return { source, entries, error: null };
  } catch (err) {
    const message = err instanceof Error ? (err.name === "TimeoutError" ? "timeout" : err.message) : "unknown error";
    return { source, entries: [], error: message };
  }
}

/** Fetches all sources with a small concurrency (4 GitHub searches stay far under its 10/min unauthenticated limit). */
export async function fetchAll(sources: FeedSource[], concurrency = 6, timeoutMs = TIMEOUT_MS): Promise<FetchResult[]> {
  const results: FetchResult[] = new Array(sources.length);
  let next = 0;
  async function worker(): Promise<void> {
    while (next < sources.length) {
      const index = next++;
      const source = sources[index];
      results[index] = await fetchSource(source, timeoutMs);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, sources.length) }, worker));
  return results;
}

/**
 * HN gives no excerpt. For those entries only, read the article page's own meta description (og:description or
 * description): one normal page load, public pages only. Returns "" when the page has none or can't be read.
 */
export async function fetchMetaDescription(url: string, timeoutMs = TIMEOUT_MS): Promise<string> {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": FEED_USER_AGENT, Accept: "text/html" },
      redirect: "follow",
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok || !/html/i.test(res.headers.get("content-type") ?? "")) return "";
    const head = (await res.text()).slice(0, 200_000);
    for (const tag of head.match(/<meta[^>]*>/gi) ?? []) {
      if (!/(?:property|name)=["'](?:og:description|description)["']/i.test(tag)) continue;
      const content = /content=("([^"]*)"|'([^']*)')/i.exec(tag);
      const text = content ? stripHtml(content[2] ?? content[3] ?? "") : "";
      if (text.length >= 40) return text.slice(0, MAX_EXCERPT);
    }
    return "";
  } catch {
    return "";
  }
}

export function urlHash(url: string): string {
  return createHash("sha1").update(url).digest("hex").slice(0, 12);
}

/**
 * A fuller excerpt for entries whose feed text is too short to edit: the page's meta description plus its first
 * substantial paragraphs, from one normal page load of a public article. Returns "" when nothing usable is found.
 */
export async function fetchArticleExcerpt(url: string, timeoutMs = TIMEOUT_MS): Promise<string> {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": FEED_USER_AGENT, Accept: "text/html" },
      redirect: "follow",
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok || !/html/i.test(res.headers.get("content-type") ?? "")) return "";
    const html = (await res.text()).slice(0, 600_000);
    let description = "";
    for (const tag of html.match(/<meta[^>]*>/gi) ?? []) {
      if (!/(?:property|name)=["'](?:og:description|description)["']/i.test(tag)) continue;
      const content = /content=("([^"]*)"|'([^']*)')/i.exec(tag);
      description = content ? stripHtml(content[2] ?? content[3] ?? "") : "";
      if (description.length >= 40) break;
    }
    // Prefer the <article> body when there is one, so navigation and footers stay out.
    const article = /<article[\s\S]*?<\/article>/i.exec(html)?.[0] ?? html;
    const paragraphs = (article.match(/<p[\s>][\s\S]*?<\/p>/gi) ?? [])
      .map((p) => stripHtml(p))
      .filter((t) => t.length >= 80 && !/cookie|newsletter|abonnez|subscribe|©/i.test(t))
      .slice(0, 4);
    return [description, ...paragraphs].filter(Boolean).join(" ").slice(0, MAX_EXCERPT);
  } catch {
    return "";
  }
}
