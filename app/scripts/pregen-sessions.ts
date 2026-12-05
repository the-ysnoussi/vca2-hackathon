/**
 * Pre-generates lesson v2 content (map + teaching for every station x every opening option) so the deployed demo
 * works without an AI key. Usage (from app/):
 *   npx tsx --conditions=react-server scripts/pregen-sessions.ts --user user-nora --steps step-mkt-geo
 * Needs AI_PROVIDER=claude-cli (or a key). Merges into src/data/lessons/sessions.json by (userId, stepId[, station, option]).
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { getStore } from "../src/lib/data";
import { answerOpening, planLesson } from "../src/lib/engine/lesson-v2";
import type { LessonMap, Session, StationTeaching } from "../src/lib/types";

const here = dirname(fileURLToPath(import.meta.url));
const outPath = resolve(here, "../src/data/lessons/sessions.json");
const CONCURRENCY = 2;

interface SessionsFile {
  maps: LessonMap[];
  teachings: StationTeaching[];
}

const ArgsSchema = z.object({
  user: z.string().trim().min(1).max(100),
  steps: z.array(z.string().trim().min(1).max(100)).min(1).max(30),
});

function parseArgs(argv: string[]): z.infer<typeof ArgsSchema> {
  const value = (flag: string): string | undefined => {
    const i = argv.indexOf(flag);
    return i >= 0 ? argv[i + 1] : undefined;
  };
  const parsed = ArgsSchema.safeParse({ user: value("--user"), steps: (value("--steps") ?? "").split(",").filter(Boolean) });
  if (!parsed.success) throw new Error("Usage: pregen-sessions.ts --user <userId> --steps <stepId,stepId,…>");
  return parsed.data;
}

function readExisting(): SessionsFile {
  return existsSync(outPath) ? (JSON.parse(readFileSync(outPath, "utf8")) as SessionsFile) : { maps: [], teachings: [] };
}

const save = (data: SessionsFile): void => writeFileSync(outPath, `${JSON.stringify(data, null, 2)}\n`);

/** Runs `worker` over `items`, at most `limit` at a time. */
async function pool<T>(items: T[], limit: number, worker: (item: T) => Promise<void>): Promise<void> {
  let next = 0;
  const lanes = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) await worker(items[next++]);
  });
  await Promise.all(lanes);
}

async function main(): Promise<void> {
  const { user, steps } = parseArgs(process.argv.slice(2).filter((a) => a !== "--fill"));
  const fill = process.argv.includes("--fill");
  const store = getStore();
  const found = await store.getUser(user);
  if (!found || found.access !== "employee") throw new Error(`${user} is not an employee`);
  const admin: Session = { userId: "user-admin", access: "admin", companyId: null, exp: Date.now() + 3_600_000 };
  const learner: Session = { userId: found.id, access: "employee", companyId: found.companyId, exp: Date.now() + 3_600_000 };

  const data = readExisting();
  for (const stepId of steps) {
    const started = Date.now();
    // --fill keeps the saved map and only generates the teachings it is missing (e.g. after a usage limit cut a run).
    const saved = fill ? data.maps.find((m) => m.userId === found.id && m.stepId === stepId) : undefined;
    let map: LessonMap;
    if (saved) {
      map = saved;
      await store.saveLessonMap(saved);
      console.log(`map  ${stepId}: kept the saved map (${saved.stations.length} stations)`);
    } else {
      map = await planLesson(stepId, admin, { regenerate: true, forUserId: found.id });
      data.maps = [...data.maps.filter((m) => !(m.userId === map.userId && m.stepId === map.stepId)), map];
      data.teachings = data.teachings.filter((t) => !(t.userId === map.userId && t.stepId === map.stepId));
      save(data);
      console.log(`map  ${stepId}: ${map.stations.length} stations, ${map.minutes} min (${Math.round((Date.now() - started) / 1000)} s)`);
    }
    const have = new Set(
      data.teachings.filter((t) => t.userId === map.userId && t.stepId === map.stepId).map((t) => `${t.stationId}/${t.openingOptionId}`),
    );
    const jobs = map.stations
      .flatMap((s) => s.opening.options.map((o) => ({ stationId: s.id, optionId: o.id })))
      .filter((j) => !have.has(`${j.stationId}/${j.optionId}`));
    await pool(jobs, CONCURRENCY, async ({ stationId, optionId }) => {
      const t0 = Date.now();
      try {
        const teaching = await answerOpening(stepId, stationId, optionId, learner);
        data.teachings.push(teaching);
        save(data);
        console.log(`ok   ${stationId}/${optionId}  ${teaching.workObject.kind}  (${Math.round((Date.now() - t0) / 1000)} s)`);
      } catch (error) {
        console.error(`FAIL ${stationId}/${optionId}:`, error instanceof Error ? error.message : error);
      }
    });
    // The pre-generation events and cached rows are scratch: the learner starts clean.
    await store.resetLesson(map.userId, map.stepId);
  }
  console.log(`${data.maps.length} map(s), ${data.teachings.length} teaching(s) in ${outPath}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
