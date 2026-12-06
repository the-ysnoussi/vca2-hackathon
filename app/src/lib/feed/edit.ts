/**
 * Turns selected entries into FeedItems, two ways:
 * - AI mode: the feed-editor agent judges, rewrites in French, and may propose a prompt (an extra "prompt" item);
 * - light mode (no AI available): the original title, the excerpt as summary, the kind from the source's kindHint.
 * The URL, source and date always come from the source. Only keep = true and relevance >= MIN_RELEVANCE survive.
 */
import { z } from "zod";
import { runJsonAgent } from "../agents/run";
import type { FeedItem, FeedKind } from "../types";
import { urlHash } from "./fetch";
import { fieldProfile } from "./profiles";
import { fieldHits, type SelectedEntry } from "./select";
import type { EditedFeedEntry, FeedSource, KindHint, PromptIdea } from "./types";

export const MIN_RELEVANCE = 0.55;
/** At most this many AI-proposed prompts per run. */
export const MAX_PROMPT_ITEMS = 3;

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
  promptIdea: z
    .object({ title: z.string().min(1).max(140), prompt: z.string().min(40).max(4000) })
    .nullable()
    .optional(),
}) satisfies z.ZodType<EditedFeedEntry>;

/** Formats are not FeedKinds: they map to one, and show as a tag. */
const FORMAT_TAG: Partial<Record<KindHint, string>> = { video: "vidéo", podcast: "podcast", discussion: "discussion" };
const KIND_OF_HINT: Record<KindHint, FeedKind> = {
  news: "news",
  skill: "skill",
  tool: "tool",
  repo: "repo",
  project: "project",
  prompt: "prompt",
  video: "skill",
  podcast: "skill",
  discussion: "news",
};

export type EditOutcome =
  | { status: "kept"; item: FeedItem; relevance: number; promptItem: FeedItem | null }
  | { status: "dropped"; url: string; reason: string }
  | { status: "failed"; selected: SelectedEntry; error: string };

function truncate(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`;
}

function cleanTags(tags: Array<string | undefined>, max = 4): string[] {
  const seen = new Set<string>();
  for (const tag of tags) {
    const t = tag?.trim().toLowerCase();
    if (t && !seen.has(t)) seen.add(t);
  }
  return [...seen].slice(0, max);
}

function baseItem(selected: SelectedEntry): Pick<FeedItem, "fieldId" | "sourceUrl" | "sourceName" | "publishedAt" | "stepId" | "publishedBy" | "sourceId"> {
  const { entry, source } = selected;
  return {
    fieldId: selected.fieldId,
    sourceUrl: entry.url,
    sourceName: source.name,
    publishedAt: entry.publishedAt,
    stepId: null,
    publishedBy: null,
    sourceId: source.id,
  };
}

export function toFeedItem(selected: SelectedEntry, edited: EditedFeedEntry): FeedItem {
  const { entry, source } = selected;
  return {
    ...baseItem(selected),
    id: `feed-ing-${urlHash(entry.url)}`,
    // a GitHub repository is a repo whatever the editor says; formats keep the editor's kind and add their tag
    kind: source.kindHint === "repo" ? "repo" : edited.kind,
    title: truncate(edited.title.trim(), 110),
    summary: edited.summary.trim(),
    body: `Pourquoi ça compte : ${edited.whyItMatters.trim()}`,
    tags: cleanTags([FORMAT_TAG[source.kindHint], ...edited.tags]),
  };
}

/** The editor's prompt idea as its own feed item, linked to the article it applies. */
export function toPromptItem(selected: SelectedEntry, edited: EditedFeedEntry, idea: PromptIdea): FeedItem {
  const { entry, source } = selected;
  return {
    ...baseItem(selected),
    id: `feed-ing-p-${urlHash(entry.url)}`,
    kind: "prompt",
    title: truncate(`Prompt à essayer : ${idea.title.trim()}`, 110),
    summary: `Un prompt prêt à l'emploi qui applique la méthode de « ${truncate(edited.title.trim(), 90)} » (${source.name}). Remplace ce qui est entre crochets avant de l'utiliser.`,
    body: idea.prompt.trim(),
    tags: cleanTags(["prompt", "proposé par l'IA", ...edited.tags], 4),
  };
}

/** Field terms worth showing as a tag in light mode, in the feed's French vocabulary. */
const LIGHT_TAGS: Record<string, string> = {
  linkedin: "linkedin",
  seo: "seo",
  référencement: "seo",
  referencement: "seo",
  newsletter: "newsletter",
  email: "e-mail",
  "e-mail": "e-mail",
  chatgpt: "chatgpt",
  gemini: "gemini",
  perplexity: "perplexity",
  "ai overview": "ai overviews",
  "generative engine": "geo",
  "intelligence artificielle": "ia",
  "artificial intelligence": "ia",
  llm: "ia",
  copilot: "copilot",
  claude: "claude",
  agent: "agents",
  mcp: "mcp",
  rag: "rag",
  "code review": "revue de code",
  "revue de code": "revue de code",
  "pull request": "pull request",
  security: "sécurité",
  sécurité: "sécurité",
  dependency: "dépendances",
  dépendance: "dépendances",
  prompt: "prompt",
  evaluation: "évaluation",
  évaluation: "évaluation",
  hubspot: "hubspot",
  crm: "crm",
  instagram: "instagram",
  youtube: "youtube",
  tiktok: "tiktok",
  webinar: "webinaire",
  webinaire: "webinaire",
  b2b: "b2b",
  analytics: "mesure",
  attribution: "mesure",
  kpi: "mesure",
  rgpd: "rgpd",
  gdpr: "rgpd",
  campaign: "campagne",
  campagne: "campagne",
  brand: "marque",
  marque: "marque",
};

/** First sentences of the excerpt, up to about `max` characters (pictographs removed). */
function leadSentences(raw: string, max = 320): string {
  const text = raw
    .replace(/\p{Extended_Pictographic}️?/gu, "")
    .replace(/(https?:\/\/|www\.)\S+/gi, "") // promo links in video and podcast descriptions
    .replace(/\s+/g, " ")
    .trim();
  const sentences = text.match(/[^.!?…]+[.!?…]+(\s|$)/g) ?? [text];
  let out = "";
  for (const s of sentences) {
    if (out.includes(s.trim())) continue; // feeds sometimes repeat their description
    if (out && (out + s).length > max) break;
    out += s;
  }
  return truncate(out.trim() || text, max);
}

/** Relevance without AI: how many field terms the entry mentions. One term = just above the bar. */
export function lightRelevance(selected: SelectedEntry): number {
  return Math.min(0.9, 0.45 + 0.1 * fieldHits(selected.entry, selected.fieldId).length);
}

/** Light mode: nothing rewritten, nothing invented; the reader sees the original title and the source's own excerpt. */
export function toLightItem(selected: SelectedEntry): FeedItem | null {
  const { entry, source } = selected;
  if (entry.excerpt.length < 40 || lightRelevance(selected) < MIN_RELEVANCE) return null;
  const hits = fieldHits(entry, selected.fieldId).map((t) => LIGHT_TAGS[t]);
  return {
    ...baseItem(selected),
    id: `feed-ing-${urlHash(entry.url)}`,
    kind: KIND_OF_HINT[source.kindHint],
    title: truncate(entry.title.replace(/\s+via\s+@\S+(,\s*@\S+)*\s*$/i, "").trim(), 110), // SEJ's "via @handle"
    summary: leadSentences(entry.excerpt),
    body: null,
    tags: cleanTags([FORMAT_TAG[source.kindHint], source.lang === "en" ? "en anglais" : undefined, ...hits]),
  };
}

function editorInput(source: FeedSource, selected: SelectedEntry): unknown {
  const { entry } = selected;
  return {
    article: {
      titre: entry.title,
      extrait: entry.excerpt,
      url: entry.url,
      source: source.name,
      langue: source.lang,
      format: FORMAT_TAG[source.kindHint] ?? "article",
      type_habituel_de_la_source: KIND_OF_HINT[source.kindHint],
      date: entry.publishedAt.slice(0, 10),
      auteur: entry.author,
      score: entry.score,
    },
    profil_du_champ: fieldProfile(selected.fieldId).profile,
  };
}

export async function editEntry(selected: SelectedEntry, signal?: AbortSignal): Promise<EditOutcome> {
  const { entry, source } = selected;
  try {
    const edited = await runJsonAgent("feed-editor", editorInput(source, selected), editedSchema, { signal });
    if (!edited.keep) return { status: "dropped", url: entry.url, reason: edited.dropReason ?? "écarté par l'éditeur" };
    if (edited.relevance < MIN_RELEVANCE) {
      return { status: "dropped", url: entry.url, reason: `pertinence ${edited.relevance.toFixed(2)} < ${MIN_RELEVANCE}` };
    }
    if (!edited.summary.trim() || !edited.whyItMatters.trim()) {
      return { status: "dropped", url: entry.url, reason: "résumé vide" };
    }
    const promptItem = edited.promptIdea ? toPromptItem(selected, edited, edited.promptIdea) : null;
    return { status: "kept", item: toFeedItem(selected, edited), relevance: edited.relevance, promptItem };
  } catch (err) {
    return { status: "failed", selected, error: err instanceof Error ? err.message : "unknown error" };
  }
}

/** Edits entries with a small concurrency (the claude-cli provider has its own gate too). Stops starting new ones on abort. */
export async function editAll(selected: SelectedEntry[], concurrency = 2, signal?: AbortSignal): Promise<EditOutcome[]> {
  const outcomes: EditOutcome[] = new Array(selected.length);
  let next = 0;
  async function worker(): Promise<void> {
    while (next < selected.length) {
      const index = next++;
      outcomes[index] = signal?.aborted
        ? { status: "failed", selected: selected[index], error: "time budget reached" }
        : await editEntry(selected[index], signal);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, selected.length) }, worker));
  return outcomes;
}

/** The kept items plus at most MAX_PROMPT_ITEMS prompt items (from the most relevant articles). */
export function itemsFromOutcomes(outcomes: EditOutcome[]): FeedItem[] {
  const kept = outcomes.filter((o): o is Extract<EditOutcome, { status: "kept" }> => o.status === "kept");
  const prompts = kept
    .filter((o) => o.promptItem)
    .sort((a, b) => b.relevance - a.relevance)
    .slice(0, MAX_PROMPT_ITEMS)
    .map((o) => o.promptItem as FeedItem);
  return [...kept.map((o) => o.item), ...prompts];
}
