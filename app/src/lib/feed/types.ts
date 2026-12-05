/**
 * Real feed intake (contract, wave 2.0; extended in wave 2.2 by C10).
 * sources → fetch → RawFeedEntry → dedupe + relevance prefilter + kind quotas → feed-editor agent (or light mode) → FeedItem.
 * No `server-only` import: the ingestion script runs outside Next.
 */
import type { FeedKind } from "../types";

export type SourceKind = "rss" | "atom" | "hn-algolia" | "github-search";

/**
 * What a source mostly brings. Used to balance each run (quotas in select.ts) and as the kind in light mode.
 * video / podcast / discussion are formats, not FeedKinds: edit.ts maps them to a FeedKind and puts the format in the tags.
 */
export type KindHint = "news" | "skill" | "tool" | "repo" | "project" | "prompt" | "video" | "podcast" | "discussion";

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
  kindHint: KindHint;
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
  /** extra signals for github / hn / youtube (stars, points, views) */
  score: number | null;
}

/** A ready-to-use prompt the editor derives from an article that teaches a technique. */
export interface PromptIdea {
  /** short name of the technique, French, ≤ 60 chars */
  title: string;
  /** the prompt itself, French, with [brackets] for what the reader fills in */
  prompt: string;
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
  /** only when the article teaches a technique; becomes an extra "prompt" item (capped per run) */
  promptIdea?: PromptIdea | null;
}
