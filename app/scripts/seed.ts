/**
 * Loads the demo world.
 *   npx tsx scripts/seed.ts --json   writes app/src/data/mock/*.json (the snapshot Lane A reads)
 *   npx tsx scripts/seed.ts          clears and refills Postgres (DATABASE_URL), in one transaction, idempotent
 * Run from app/. Does not import lib/db/client.ts (it uses "server-only", which throws outside Next).
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../src/lib/db/schema";
import { assertSeedConsistent, buildSeedData, type SeedData } from "../src/data/seed-data";

const MOCK_DIR = resolve(process.cwd(), "src/data/mock");

const JSON_FILES: Record<string, (seed: SeedData) => unknown> = {
  "companies.json": (s) => s.companies,
  "fields.json": (s) => s.fields,
  "roles.json": (s) => s.roles,
  "users.json": (s) => s.users,
  "surveys.json": (s) => s.surveys,
  "feed.json": (s) => s.feed,
  "steps.json": (s) => s.steps,
  "lessons.json": (s) => s.lessons,
  "progress.json": (s) => s.progress,
  "tutor-messages.json": (s) => s.tutorMessages,
};

function writeJson(seed: SeedData): void {
  mkdirSync(MOCK_DIR, { recursive: true });
  for (const [file, pick] of Object.entries(JSON_FILES)) {
    writeFileSync(resolve(MOCK_DIR, file), JSON.stringify(pick(seed), null, 2) + "\n", "utf8");
  }
  console.log(`Wrote ${Object.keys(JSON_FILES).length} JSON files to ${MOCK_DIR}`);
}

const toDate = (iso: string): Date => new Date(iso);

async function seedPostgres(seed: SeedData, url: string): Promise<void> {
  const client = postgres(url, { max: 1, prepare: false });
  const db = drizzle({ client, schema });
  try {
    await db.transaction(async (tx) => {
      // Children first, so foreign keys never complain.
      await tx.delete(schema.curriculumProposals);
      await tx.delete(schema.lessonAttempts);
      await tx.delete(schema.generatedLessons);
      await tx.delete(schema.sourceFollows);
      await tx.delete(schema.feedInteractions);
      await tx.delete(schema.tutorMessages);
      await tx.delete(schema.progress);
      await tx.delete(schema.feedItems);
      await tx.delete(schema.lessons);
      await tx.delete(schema.stepParents);
      await tx.delete(schema.roadmapSteps);
      await tx.delete(schema.surveyResponses);
      await tx.delete(schema.users);
      await tx.delete(schema.companyRoles);
      await tx.delete(schema.fields);
      await tx.delete(schema.companies);

      await tx.insert(schema.companies).values(seed.companies);
      await tx.insert(schema.fields).values(seed.fields);
      await tx.insert(schema.companyRoles).values(
        seed.roles.map((r) => ({
          id: r.id,
          companyId: r.companyId,
          fieldId: r.fieldId,
          title: r.title,
          family: r.family,
          cardTitle: r.card.title,
          cardImageKey: r.card.imageKey,
          workflowIds: r.workflowIds,
          tools: r.tools,
        })),
      );
      await tx.insert(schema.users).values(seed.users.map((u) => ({ ...u, createdAt: toDate(u.createdAt) })));
      await tx
        .insert(schema.surveyResponses)
        .values(seed.surveys.map((r) => ({ ...r, completedAt: toDate(r.completedAt) })));
      await tx.insert(schema.roadmapSteps).values(
        seed.steps.map((s) => ({
          id: s.id,
          fieldId: s.fieldId,
          title: s.title,
          description: s.description,
          depth: s.depth,
          availableFrom: toDate(s.availableFrom),
          createdAt: toDate(s.createdAt),
        })),
      );
      const edges = seed.steps.flatMap((s) => s.parentIds.map((parentId) => ({ stepId: s.id, parentId })));
      if (edges.length > 0) await tx.insert(schema.stepParents).values(edges);
      await tx.insert(schema.lessons).values(seed.lessons);
      await tx.insert(schema.feedItems).values(seed.feed.map((f) => ({ ...f, publishedAt: toDate(f.publishedAt) })));
      await tx.insert(schema.progress).values(
        seed.progress.map((p) => ({
          ...p,
          startedAt: toDate(p.startedAt),
          completedAt: p.completedAt ? toDate(p.completedAt) : null,
        })),
      );
      await tx
        .insert(schema.tutorMessages)
        .values(seed.tutorMessages.map((m) => ({ ...m, createdAt: toDate(m.createdAt) })));
    });
    console.log(
      `Seeded Postgres: ${seed.users.length} users, ${seed.steps.length} steps, ${seed.lessons.length} lessons, ${seed.feed.length} feed items.`,
    );
  } finally {
    await client.end();
  }
}

async function main(): Promise<void> {
  const seed = buildSeedData();
  assertSeedConsistent(seed);

  if (process.argv.includes("--json")) {
    writeJson(seed);
    return;
  }

  const envFile = resolve(process.cwd(), ".env.local");
  if (!process.env.DATABASE_URL && existsSync(envFile)) process.loadEnvFile(envFile);
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("DATABASE_URL is missing. Set it in app/.env.local or the environment, then run again.");
    process.exit(1);
  }
  await seedPostgres(seed, url);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
