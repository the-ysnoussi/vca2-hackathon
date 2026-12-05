import type { Family, FeedFilter, FeedKind } from "@/lib/types";

export const KIND_LABEL: Record<FeedKind, string> = {
  news: "Actu",
  skill: "Compétence",
  tool: "Outil",
  prompt: "Prompt",
  repo: "Dépôt",
  project: "Projet",
};

/** Chip order in the header row. */
export const KIND_CHIPS: { kind: FeedKind | null; label: string }[] = [
  { kind: null, label: "Tout" },
  { kind: "news", label: "Actus" },
  { kind: "skill", label: "Compétences" },
  { kind: "tool", label: "Outils" },
  { kind: "prompt", label: "Prompts" },
  { kind: "repo", label: "Dépôts" },
  { kind: "project", label: "Projets" },
];

export const FAMILY_COLORS: Record<Family, { accent: string; tint: string }> = {
  creatifs: { accent: "#D79A1E", tint: "#FBF5E4" },
  tech: { accent: "#8A63A6", tint: "#F1ECF6" },
  conseil: { accent: "#4F9A6E", tint: "#EAF4EE" },
  terrain: { accent: "#4A8DB3", tint: "#E8F2F8" },
};

const ROMAN: [number, string][] = [
  [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
];

export function toRoman(level: number): string {
  let n = Math.max(1, Math.min(39, Math.round(level)));
  let out = "";
  for (const [value, glyph] of ROMAN) {
    while (n >= value) {
      out += glyph;
      n -= value;
    }
  }
  return out;
}

export function feedHref(filter: FeedFilter, kind: FeedKind | null, sourceId: string | null): string {
  const q = new URLSearchParams();
  if (filter !== "all") q.set("filtre", filter);
  if (kind) q.set("type", kind);
  if (sourceId) q.set("source", sourceId);
  const s = q.toString();
  return s ? `/app/fil?${s}` : "/app/fil";
}

/** Coarse on purpose (days), so server and client renders agree. */
export function relativeFr(iso: string, now = Date.now()): string {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return "";
  const days = Math.floor((now - t) / 86_400_000);
  if (days <= 0) return "aujourd'hui";
  if (days === 1) return "hier";
  if (days < 7) return `il y a ${days} j`;
  if (days < 30) return `il y a ${Math.floor(days / 7)} sem.`;
  return new Date(t).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
}

export function domainOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function monogram(name: string): string {
  const letters = name
    .split(/\s+/)
    .map((w) => w.replace(/[^\p{L}]/gu, ""))
    .filter(Boolean);
  const first = letters[0]?.[0] ?? "?";
  const second = letters.length > 1 ? letters[1][0] : (letters[0]?.[1] ?? "");
  return (first + second).toUpperCase();
}

const WHY_MARKER = "Pourquoi ça compte : ";

/** The « Pour toi » text: what follows the marker in the item body, or null. */
export function whyForYou(body: string | null): string | null {
  if (!body) return null;
  const i = body.indexOf(WHY_MARKER);
  if (i === -1) return null;
  const text = body.slice(i + WHY_MARKER.length).trim();
  return text || null;
}

export function colleaguesLabel(n: number): string {
  return n === 1 ? "1 collègue" : `${n} collègues`;
}
