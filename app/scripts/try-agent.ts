/**
 * Smoke test of the claude-cli provider and the agent runner (uses the Claude subscription: keep it tiny).
 * Run: AI_PROVIDER=claude-cli npx tsx --conditions=react-server scripts/try-agent.ts
 */
import { z } from "zod";
import { getAiProvider } from "../src/lib/ai";
import { runJsonWithSpec } from "../src/lib/agents/run";
import { shared } from "../src/lib/agents/prompts/shared";

async function streamOneLine(): Promise<void> {
  const provider = getAiProvider();
  const model = process.env.AI_MODEL_FAST || "claude-sonnet-5-5";
  console.log(`[1] provider=${provider.name} model=${model}`);
  const start = performance.now();
  let first = -1;
  let text = "";
  for await (const chunk of provider.chat([{ role: "user", content: "Dis bonjour en une phrase." }], { system: "Réponds en français, en une seule phrase courte.", model, maxTokens: 100 })) {
    if (first < 0) first = performance.now() - start;
    text += chunk;
  }
  console.log(`    answer: ${text.trim()}`);
  console.log(`    first token ${Math.round(first)} ms, done ${Math.round(performance.now() - start)} ms`);
}

async function jsonAgent(): Promise<void> {
  const schema = z.object({ topic: z.string(), confidence: z.number().min(0).max(1) });
  const spec = {
    id: "feed-editor" as const,
    tier: "fast" as const,
    maxTokens: 200,
    fragments: [shared, 'Tu classes une phrase par sujet. Réponds avec {"topic": string court, "confidence": nombre entre 0 et 1}.'],
  };
  const start = performance.now();
  const result = await runJsonWithSpec(spec, "Les posts LinkedIn des associés génèrent plus de leads que la page entreprise", schema, {
    contextAppendix: "Cabinet : Halden & Rocher Conseil. Équipe : Marketing & Communication.",
  });
  console.log(`[2] runJsonAgent -> ${JSON.stringify(result)} in ${Math.round(performance.now() - start)} ms`);
}

async function main(): Promise<void> {
  await streamOneLine();
  await jsonAgent();
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
