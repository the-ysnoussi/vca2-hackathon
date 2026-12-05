/**
 * Runs the feed-editor agent on each selected entry and maps the verdicts to FeedItem.
 * Only keep = true and relevance >= MIN_RELEVANCE survive. The URL, source name and date always come from the source.
 */
import { z } from "zod";
import { runJsonAgent } from "../agents/run";
import type { FeedItem } from "../types";
import { urlHash } from "./fetch";
import type { SelectedEntry } from "./select";
import type { EditedFeedEntry } from "./types";

export const MIN_RELEVANCE = 0.55;

/** What the agent is told about the field (kept short: the prompt itself carries the method). */
export const MARKETING_FIELD_PROFILE =
  "Équipe Marketing & Communication d'un cabinet de conseil de 250 personnes (Paris, Lyon) : LinkedIn des associés et page entreprise, newsletter, site et SEO, événements et webinaires, reporting des leads, premiers usages d'outils d'IA.";

// Lenient on length: titles are truncated in code rather than failing a whole entry on a few characters.
const editedSchema = z.object({
  keep: z.boolean(),
  dropReason: z.string().nullable(),
  kind: z.enum(["skill", "repo", "prompt", "tool", "project", "news"]),
  title: z.string().min(1).max(220),
  summary: z.string(),
  whyItMatters: z.string(),
  tags: z.array(z.string()).max(8),
  relevance: z.number().min(0).max(1),
}) satisfies z.ZodType<EditedFeedEntry>;

export type EditOutcome =
  | { status: "kept"; item: FeedItem }
  | { status: "dropped"; url: string; reason: string }
  | { status: "failed"; url: string; error: string };

function truncate(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`;
}

export function toFeedItem(selected: SelectedEntry, edited: EditedFeedEntry): FeedItem {
  const { entry, source } = selected;
  return {
    id: `feed-ing-${urlHash(entry.url)}`,
    fieldId: "marketing",
    kind: edited.kind,
    title: truncate(edited.title.trim(), 110),
    summary: edited.summary.trim(),
    body: `Pourquoi ça compte : ${edited.whyItMatters.trim()}`,
    sourceUrl: entry.url,
    sourceName: source.name,
    tags: edited.tags.map((t) => t.trim().toLowerCase()).filter(Boolean).slice(0, 4),
    publishedAt: entry.publishedAt,
    stepId: null,
    publishedBy: null,
    sourceId: source.id,
  };
}

export async function editEntry(selected: SelectedEntry, signal?: AbortSignal): Promise<EditOutcome> {
  const { entry, source } = selected;
  const input = {
    article: {
      titre: entry.title,
      extrait: entry.excerpt,
      url: entry.url,
      source: source.name,
      date: entry.publishedAt.slice(0, 10),
      auteur: entry.author,
      score: entry.score,
    },
    profil_du_champ: MARKETING_FIELD_PROFILE,
  };
  try {
    const edited = await runJsonAgent("feed-editor", input, editedSchema, { signal });
    if (!edited.keep) return { status: "dropped", url: entry.url, reason: edited.dropReason ?? "écarté par l'éditeur" };
    if (edited.relevance < MIN_RELEVANCE) {
      return { status: "dropped", url: entry.url, reason: `pertinence ${edited.relevance.toFixed(2)} < ${MIN_RELEVANCE}` };
    }
    if (!edited.summary.trim() || !edited.whyItMatters.trim()) {
      return { status: "dropped", url: entry.url, reason: "résumé vide" };
    }
    return { status: "kept", item: toFeedItem(selected, edited) };
  } catch (err) {
    return { status: "failed", url: entry.url, error: err instanceof Error ? err.message : "unknown error" };
  }
}

/** Edits entries with a small concurrency (the claude-cli provider has its own gate too). */
export async function editAll(selected: SelectedEntry[], concurrency = 2, signal?: AbortSignal): Promise<EditOutcome[]> {
  const outcomes: EditOutcome[] = new Array(selected.length);
  let next = 0;
  async function worker(): Promise<void> {
    while (next < selected.length && !signal?.aborted) {
      const index = next++;
      outcomes[index] = await editEntry(selected[index], signal);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, selected.length) }, worker));
  return outcomes.filter(Boolean);
}
