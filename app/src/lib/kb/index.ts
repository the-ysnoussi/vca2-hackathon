/**
 * Company knowledge base (contract, wave 2.2 signatures). C2 implements it.
 * Source: app/src/data/kb/halden-rocher/*.md (frontmatter + body), compiled by `scripts/build-kb.ts` into
 * app/src/data/kb/kb.json (imported, so it ships with the build; no fs reads at runtime).
 * No `server-only` import: scripts use it too.
 */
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

export function loadKb(): KbDoc[] {
  throw new Error("not implemented: C2 (loadKb)");
}

/** Tag + keyword scoring (accent-insensitive French), boosted for the given roles / departments. */
export function searchKb(query: string, opts?: { roles?: string[]; departments?: string[]; k?: number }): KbHit[] {
  void query;
  void opts;
  throw new Error("not implemented: C2 (searchKb)");
}
