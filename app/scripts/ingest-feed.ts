/**
 * Real feed intake. Usage (from app/):
 *   npx tsx --conditions=react-server scripts/ingest-feed.ts [--no-ai | --light] [--limit N] [--field <id>] [--db]
 * --field : one field id (e.g. marketing, developpement). Default: every field that has sources, one after the other,
 *           each with its own selection quotas and dedupe (--limit applies per field).
 * --no-ai : stop after selection, write src/data/feed/raw-latest.json for inspection (nothing ingested).
 * --light : no AI: original titles, excerpts as summaries, kinds from the sources' hints (what the cron does without a key).
 * default : run the feed-editor agent (AI_PROVIDER, e.g. claude-cli), merge into ingested.json (newest first, deduped).
 * --db    : also insert the new items into Postgres (own drizzle client, no server-only imports), skipping URLs already there.
 * The GitHub Actions workflow (.github/workflows/feed-daily.yml) runs this with --db every morning.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { collectCandidates, editCandidates, kindMix, type Candidates } from "../src/lib/feed/pipeline";
import { fieldsWithSources } from "../src/lib/feed/sources";
import type { FeedItem } from "../src/lib/types";

const here = dirname(fileURLToPath(import.meta.url));
const dataDir = resolve(here, "../src/data/feed");
const rawPath = resolve(dataDir, "raw-latest.json");
const ingestedPath = resolve(dataDir, "ingested.json");

interface Args {
  noAi: boolean;
  light: boolean;
  limit: number;
  db: boolean;
  field: string | null;
}

function parseArgs(argv: string[]): Args {
  const limitIndex = argv.indexOf("--limit");
  const limit = limitIndex >= 0 ? Number(argv[limitIndex + 1]) : 40;
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new Error("--limit must be an integer between 1 and 100");
  const fieldIndex = argv.indexOf("--field");
  const field = fieldIndex >= 0 ? (argv[fieldIndex + 1] ?? "") : null;
  if (field !== null && !fieldsWithSources().includes(field)) {
    throw new Error(`--field must be one of: ${fieldsWithSources().join(", ")}`);
  }
  return { noAi: argv.includes("--no-ai"), light: argv.includes("--light"), limit, db: argv.includes("--db"), field };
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

/** Keyed by id: an article and the prompt derived from it share a URL but not an id. Fresh wins. */
function mergeItems(previous: FeedItem[], fresh: FeedItem[]): FeedItem[] {
  const byId = new Map<string, FeedItem>();
  for (const item of [...previous, ...fresh]) byId.set(item.id, item);
  return [...byId.values()].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

async function withDb<T>(run: (db: import("drizzle-orm/postgres-js").PostgresJsDatabase) => Promise<T>): Promise<T> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("--db needs DATABASE_URL");
  const { drizzle } = await import("drizzle-orm/postgres-js");
  const { default: postgres } = await import("postgres");
  const client = postgres(url, { max: 1 });
  try {
    return await run(drizzle({ client }));
  } finally {
    await client.end();
  }
}

async function dbUrls(): Promise<string[]> {
  const { feedItems } = await import("../src/lib/db/schema");
  return withDb(async (db) => (await db.select({ url: feedItems.sourceUrl }).from(feedItems)).map((r) => r.url ?? ""));
}

async function insertDb(items: FeedItem[]): Promise<void> {
  const { feedItems } = await import("../src/lib/db/schema");
  await withDb(async (db) => {
    for (const item of items) {
      await db
        .insert(feedItems)
        .values({ ...item, sourceId: item.sourceId ?? null, publishedAt: new Date(item.publishedAt) })
        .onConflictDoNothing({ target: feedItems.id });
    }
  });
}

function printSources(c: Candidates): void {
  console.log("\n" + "source".padEnd(30), "hint".padEnd(11), "status".padEnd(12), "fetched".padStart(7), "selected".padStart(9), " newest");
  for (const s of c.sources) {
    console.log(
      s.id.padEnd(30),
      s.kindHint.padEnd(11),
      s.status.slice(0, 12).padEnd(12),
      String(s.fetched).padStart(7),
      String(s.selected).padStart(9),
      " ",
      s.newest ?? "-",
    );
  }
  console.log(`\nTotal fetched: ${c.fetched}, selected: ${c.selected.length}`);
  console.log("Selection by source hint:", JSON.stringify(c.hintMix));
}

async function ingestField(fieldId: string, args: Args, existingUrls: Array<string | null>): Promise<{ items: FeedItem[]; raw: unknown[] }> {
  console.log(`
=== Field: ${fieldId} ===
Fetching sources...`);
  const candidates = await collectCandidates({ fieldId, limit: args.limit, existingUrls });
  printSources(candidates);

  if (args.noAi) {
    const raw = candidates.selected.map(({ entry, source, rank }) => ({
      field: fieldId,
      source: source.name,
      hint: source.kindHint,
      rank: Number(rank.toFixed(3)),
      ...entry,
    }));
    return { items: [], raw };
  }

  const mode = args.light ? "light" : "ai";
  console.log(`
Editing ${candidates.selected.length} entries (${mode} mode)...`);
  const report = await editCandidates(candidates.selected, { mode, concurrency: 2 });
  for (const d of report.dropped) console.log(`  dropped ${d.url}: ${d.reason}`);
  for (const f of report.failed) console.log(`  FAILED  ${f.url}: ${f.error}`);
  console.log(`
[${fieldId}] kept ${report.items.length} items (${report.prompts} AI prompts) from ${candidates.selected.length} entries.`);
  console.log(`[${fieldId}] kept by kind:`, JSON.stringify(kindMix(report.items)));
  return { items: report.items, raw: [] };
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const previous = readIngested();
  const existingUrls: Array<string | null> = previous.map((i) => i.sourceUrl);
  if (args.db) existingUrls.push(...(await dbUrls()));

  const fields = args.field ? [args.field] : fieldsWithSources();
  const allItems: FeedItem[] = [];
  const allRaw: unknown[] = [];
  for (const fieldId of fields) {
    const { items, raw } = await ingestField(fieldId, args, existingUrls);
    // a URL kept for one field is never offered to the next
    existingUrls.push(...items.map((i) => i.sourceUrl), ...raw.map((r) => (r as { url: string }).url));
    allItems.push(...items);
    allRaw.push(...raw);
  }

  if (args.noAi) {
    writeFileSync(rawPath, `${JSON.stringify(allRaw, null, 2)}
`);
    console.log(`Wrote ${rawPath}`);
    return;
  }

  const merged = mergeItems(previous, allItems);
  writeFileSync(ingestedPath, `${JSON.stringify(merged, null, 2)}
`);
  console.log(`
Kept ${allItems.length} items in total. ingested.json now has ${merged.length} items.`);
  if (args.db) {
    await insertDb(allItems);
    console.log(`Inserted ${allItems.length} items into Postgres.`);
  }
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
