/**
 * Real feed intake. Usage (from app/):
 *   npx tsx --conditions=react-server scripts/ingest-feed.ts [--no-ai] [--limit N] [--db]
 * --no-ai : stop after selection, write src/data/feed/raw-latest.json for inspection.
 * default : run the feed-editor agent, merge with the previous ingested.json (newest first, deduped).
 * --db    : also upsert the items into Postgres (own drizzle client, no server-only imports).
 * No `server-only` import here: this runs outside Next.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { editAll } from "../src/lib/feed/edit";
import { fetchAll, fetchMetaDescription, fetchArticleExcerpt } from "../src/lib/feed/fetch";
import { selectEntries } from "../src/lib/feed/select";
import { allSources } from "../src/lib/feed/sources";
import type { FeedItem } from "../src/lib/types";

const here = dirname(fileURLToPath(import.meta.url));
const dataDir = resolve(here, "../src/data/feed");
const rawPath = resolve(dataDir, "raw-latest.json");
const ingestedPath = resolve(dataDir, "ingested.json");

function parseArgs(argv: string[]): { noAi: boolean; limit: number; db: boolean } {
  const limitIndex = argv.indexOf("--limit");
  const limit = limitIndex >= 0 ? Number(argv[limitIndex + 1]) : 60;
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new Error("--limit must be an integer between 1 and 100");
  return { noAi: argv.includes("--no-ai"), limit, db: argv.includes("--db") };
}

function readIngested(): FeedItem[] {
  if (!existsSync(ingestedPath)) return [];
  try {
    const parsed: unknown = JSON.parse(readFileSync(ingestedPath, "utf8"));
    return Array.isArray(parsed) ? (parsed as FeedItem[]) : [];
  } catch {
    return [];
  }
}

function mergeItems(previous: FeedItem[], fresh: FeedItem[]): FeedItem[] {
  const byUrl = new Map<string, FeedItem>();
  for (const item of [...previous, ...fresh]) byUrl.set(item.sourceUrl ?? item.id, item); // fresh wins
  return [...byUrl.values()].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

async function upsertDb(items: FeedItem[]): Promise<void> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("--db needs DATABASE_URL");
  const { drizzle } = await import("drizzle-orm/postgres-js");
  const { default: postgres } = await import("postgres");
  const { feedItems } = await import("../src/lib/db/schema");
  const client = postgres(url, { max: 1 });
  try {
    const db = drizzle({ client });
    for (const item of items) {
      const row = { ...item, publishedAt: new Date(item.publishedAt) };
      await db.insert(feedItems).values(row).onConflictDoUpdate({ target: feedItems.id, set: row });
    }
  } finally {
    await client.end();
  }
}

async function main(): Promise<void> {
  const { noAi, limit, db } = parseArgs(process.argv.slice(2));
  const now = new Date();
  const sources = allSources(now);
  const sourceMap = new Map(sources.map((s) => [s.id, s]));

  console.log(`Fetching ${sources.length} sources...`);
  const results = await fetchAll(sources);
  const all = results.flatMap((r) => r.entries);

  let selected = selectEntries(all, sourceMap, { now, total: limit });
  const selectedBySource = new Map<string, number>();
  for (const s of selected) selectedBySource.set(s.source.id, (selectedBySource.get(s.source.id) ?? 0) + 1);

  console.log("\nsource".padEnd(36), "status".padEnd(10), "fetched".padStart(7), "selected".padStart(9), " newest");
  for (const r of results) {
    const newest = r.entries.map((e) => e.publishedAt).sort().at(-1)?.slice(0, 10) ?? "-";
    console.log(
      r.source.id.padEnd(35),
      (r.error ? `FAIL ${r.error}` : "ok").padEnd(10),
      String(r.entries.length).padStart(7),
      String(selectedBySource.get(r.source.id) ?? 0).padStart(9),
      " ",
      newest,
    );
  }
  console.log(`\nTotal fetched: ${all.length}, selected: ${selected.length}`);

  // Hacker News entries carry no excerpt: read the article's meta description so the editor has real text to work from.
  const bare = selected.filter((s) => s.source.kind === "hn-algolia" && !s.entry.excerpt);
  await Promise.all(bare.map(async (s) => void (s.entry.excerpt = await fetchMetaDescription(s.entry.url))));
  if (bare.length) console.log(`Read meta descriptions for ${bare.filter((s) => s.entry.excerpt).length}/${bare.length} HN entries.`);
  // Many RSS feeds only carry a one-line teaser: read the article page for a fuller excerpt (meta + first paragraphs).
  const thin = selected.filter((s) => s.entry.excerpt.length < 350);
  await Promise.all(
    thin.map(async (s) => {
      const fuller = await fetchArticleExcerpt(s.entry.url);
      if (fuller.length > s.entry.excerpt.length) s.entry.excerpt = fuller;
    }),
  );
  if (thin.length) console.log(`Enriched ${thin.length} thin excerpts from the article pages.`);
  // Without any text the editor can only drop an entry: don't spend a call on it.
  selected = selected.filter((s) => s.entry.excerpt.length > 0);

  if (noAi) {
    const payload = selected.map(({ entry, source, rank }) => ({ source: source.name, rank: Number(rank.toFixed(3)), ...entry }));
    writeFileSync(rawPath, `${JSON.stringify(payload, null, 2)}\n`);
    console.log(`Wrote ${rawPath}`);
    return;
  }

  console.log(`\nEditing ${selected.length} entries with the feed-editor agent...`);
  const outcomes = await editAll(selected, 2);
  const kept: FeedItem[] = [];
  for (const o of outcomes) {
    if (o.status === "kept") kept.push(o.item);
    else if (o.status === "dropped") console.log(`  dropped ${o.url}: ${o.reason}`);
    else console.log(`  FAILED  ${o.url}: ${o.error}`);
  }
  const merged = mergeItems(readIngested(), kept);
  writeFileSync(ingestedPath, `${JSON.stringify(merged, null, 2)}\n`);
  console.log(`\nKept ${kept.length}/${selected.length}; ingested.json now has ${merged.length} items.`);
  if (db) {
    await upsertDb(kept);
    console.log(`Upserted ${kept.length} items into Postgres.`);
  }
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
