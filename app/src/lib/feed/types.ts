/**
 * Real feed intake (contract, wave 2.0). C4 implements the pipeline in lib/feed/.
 * sources → fetch → RawFeedEntry → dedupe + relevance prefilter → feed-editor agent → FeedItem (lib/types.ts).
 * No `server-only` import: the ingestion script runs outside Next.
 */
import type { FeedKind } from "../types";

export type SourceKind = "rss" | "atom" | "hn-algolia" | "github-search";

export interface FeedSource {
  id: string; // "search-engine-land"
  name: string; // shown as FeedItem.sourceName
  kind: SourceKind;
  /** feed URL, or the API query URL for hn-algolia / github-search */
  url: string;
  lang: "fr" | "en";
  /** fields this source feeds (e.g. ["marketing"]) */
  fieldIds: string[];
  /** 1 (low) … 3 (high): used to rank and to break ties */
  trust: 1 | 2 | 3;
}

/** One article as fetched, before any AI. Everything here comes from the source, nothing invented. */
export interface RawFeedEntry {
  sourceId: string;
  url: string; // canonical article URL (tracking params stripped)
  title: string;
  /** description / first paragraph from the feed, plain text, ≤ 1500 chars */
  excerpt: string;
  publishedAt: string; // ISO
  author: string | null;
  /** extra signals for github / hn (stars, points) */
  score: number | null;
}

/** What the feed-editor agent returns for one entry (validated with zod). */
export interface EditedFeedEntry {
  keep: boolean;
  /** why it was dropped, when keep = false */
  dropReason: string | null;
  kind: FeedKind;
  /** French, ≤ 110 chars, factual, no clickbait */
  title: string;
  /** French, 2–3 sentences, only facts present in the excerpt */
  summary: string;
  /** French, 1–2 sentences: why it matters for this field at a consulting firm */
  whyItMatters: string;
  tags: string[];
  /** 0..1 relevance to the field */
  relevance: number;
}
