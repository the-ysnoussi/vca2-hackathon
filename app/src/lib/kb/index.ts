/**
 * Company knowledge base (contract, wave 2.2 signatures). C2 implements it.
 * Source: app/src/data/kb/halden-rocher/*.md (frontmatter + body), compiled by `scripts/build-kb.ts` into
 * app/src/data/kb/kb.json (imported, so it ships with the build; no fs reads at runtime).
 * No `server-only` import: scripts use it too.
 */
import kbJson from "../../data/kb/kb.json";

export interface KbDoc {
  id: string;
  title: string;
  department: string;
  tags: string[];
  /** dataset role ids this doc matters to; [] = everyone */
  roles: string[];
  basis: "dataset" | "estimate" | "mixed";
  updated: string;
  body: string;
}

/** A retrieved passage: one ## section of a doc. */
export interface KbHit {
  docId: string;
  docTitle: string;
  section: string;
  text: string;
  score: number;
}

const DOCS = kbJson as KbDoc[];

export function loadKb(): KbDoc[] {
  return DOCS;
}

const STOPWORDS = new Set(
  ("le la les un une des de du d l et ou a au aux en dans sur pour par avec sans ce cet cette ces se sa son ses ma mon mes " +
    "ta ton tes notre nos votre vos leur leurs qui que quoi dont ne pas plus ni est sont etre ete avoir ont il elle ils elles " +
    "on nous vous je tu y comment quel quelle quels quelles faire fait peut peux ca cela si mais car donc entre vers chez " +
    "the of and to in for with is are how what")
    .split(" "),
);

function fold(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

/** Lowercase, accent-free word stems; stopwords and 1-char tokens dropped; trailing plural s/x stripped. */
export function tokenize(text: string): string[] {
  return fold(text)
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 1 && !STOPWORDS.has(w))
    .map((w) => (w.length > 3 ? w.replace(/(s|x)$/, "") : w));
}

interface Section {
  doc: KbDoc;
  heading: string;
  text: string;
  tokens: Map<string, number>;
}

/** Splits a doc on "## " headings; text before the first one is the "Introduction". */
function splitSections(doc: KbDoc): Omit<Section, "tokens">[] {
  const parts = doc.body.split(/^## +/m);
  const out: Omit<Section, "tokens">[] = [];
  parts.forEach((part, i) => {
    const text = part.trim();
    if (!text) return;
    if (i === 0) {
      // drop the "# Title" line, keep the rest only if it has substance
      const intro = text.replace(/^# .*\n?/, "").trim();
      if (intro.length > 40) out.push({ doc, heading: "Introduction", text: intro });
      return;
    }
    const nl = text.indexOf("\n");
    const heading = (nl === -1 ? text : text.slice(0, nl)).trim();
    out.push({ doc, heading, text: nl === -1 ? "" : text.slice(nl + 1).trim() });
  });
  return out;
}

let sectionsCache: Section[] | null = null;
function sections(): Section[] {
  if (!sectionsCache) {
    sectionsCache = DOCS.flatMap(splitSections).map((s) => {
      const tokens = new Map<string, number>();
      for (const t of tokenize(`${s.heading} ${s.text}`)) tokens.set(t, (tokens.get(t) ?? 0) + 1);
      return { ...s, tokens };
    });
  }
  return sectionsCache;
}

function overlaps(a: string[], b: string[]): boolean {
  return a.some((x) => b.includes(x));
}

/** Tag + keyword scoring (accent-insensitive French), boosted for the given roles / departments. */
export function searchKb(query: string, opts?: { roles?: string[]; departments?: string[]; k?: number }): KbHit[] {
  const k = opts?.k ?? 6;
  const qTokens = [...new Set(tokenize(query))];
  if (qTokens.length === 0) return [];
  const roles = opts?.roles ?? [];
  const departments = opts?.departments ?? [];

  const hits: KbHit[] = [];
  for (const s of sections()) {
    const tagTokens = new Set(s.doc.tags.flatMap(tokenize));
    const titleTokens = new Set(tokenize(`${s.doc.title} ${s.heading}`));
    let score = 0;
    for (const t of qTokens) {
      if (tagTokens.has(t)) score += 3;
      if (titleTokens.has(t)) score += 2;
      const n = s.tokens.get(t);
      if (n) score += Math.min(n, 3) * 0.5;
    }
    if (score === 0) continue; // boosts alone never make a section relevant
    if (roles.length > 0 && overlaps(roles, s.doc.roles)) score += 2;
    if (departments.length > 0 && (departments.includes(s.doc.department) || s.doc.department === "company")) score += 1;
    hits.push({ docId: s.doc.id, docTitle: s.doc.title, section: s.heading, text: s.text, score: Math.round(score * 10) / 10 });
  }
  // At most two passages per doc, so one long doc can't crowd out the rest.
  const perDoc = new Map<string, number>();
  return hits
    .sort((a, b) => b.score - a.score)
    .filter((h) => {
      const n = perDoc.get(h.docId) ?? 0;
      perDoc.set(h.docId, n + 1);
      return n < 2;
    })
    .slice(0, k);
}
