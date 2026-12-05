/**
 * Pre-generates personal lessons so the deployed demo works without an AI key.
 * Usage (from app/):
 *   npx tsx --conditions=react-server scripts/pregen-lessons.ts --user user-nora --steps step-a,step-b,step-c
 * Needs AI_PROVIDER=claude-cli (or a key) and the KB / context builder. Each lesson takes 30 to 90 s.
 * Merges by (userId, stepId) into src/data/lessons/pregenerated.json. Runs outside Next: no server-only imports here.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { getStore } from "../src/lib/data";
import { generateLesson } from "../src/lib/engine/lessons";
import type { LessonPlan, Session } from "../src/lib/types";

const here = dirname(fileURLToPath(import.meta.url));
const outPath = resolve(here, "../src/data/lessons/pregenerated.json");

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
  if (!parsed.success) {
    throw new Error("Usage: pregen-lessons.ts --user <userId> --steps <stepId,stepId,…>");
  }
  return parsed.data;
}

function readExisting(): LessonPlan[] {
  return existsSync(outPath) ? (JSON.parse(readFileSync(outPath, "utf8")) as LessonPlan[]) : [];
}

async function main(): Promise<void> {
  const { user, steps } = parseArgs(process.argv.slice(2));
  const found = await getStore().getUser(user);
  if (!found || found.access !== "employee") throw new Error(`${user} is not an employee`);
  // An admin session with forUserId: regenerating (replacing a lesson already in the JSON) is admin-only.
  const actor: Session = { userId: "user-admin", access: "admin", companyId: null, exp: Date.now() + 3_600_000 };

  let plans = readExisting();
  for (const stepId of steps) {
    const started = Date.now();
    try {
      const plan = await generateLesson(stepId, actor, { regenerate: true, forUserId: found.id });
      plans = [...plans.filter((p) => !(p.userId === plan.userId && p.stepId === plan.stepId)), plan];
      writeFileSync(outPath, `${JSON.stringify(plans, null, 2)}\n`);
      console.log(`ok   ${stepId}  ${plan.sections.length} sections, ${plan.rubric.length} criteria, ${plan.minutes} min  (${Math.round((Date.now() - started) / 1000)} s)`);
    } catch (error) {
      console.error(`FAIL ${stepId}:`, error instanceof Error ? error.message : error);
    }
  }
  console.log(`${plans.length} lesson(s) in ${outPath}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
