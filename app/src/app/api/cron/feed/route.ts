/**
 * GET /api/cron/feed: the daily refresh of Le fil, called by Vercel Cron (app/vercel.json, 05:00 UTC).
 * Vercel sends `Authorization: Bearer ${CRON_SECRET}`. Runs fetch → select → edit (AI when a provider is configured,
 * else light mode) and writes the new items through the store. In mock mode (no DATABASE_URL) it only logs.
 * Must finish under maxDuration: AI edits stop at the budget and the rest fall back to light mode.
 */
import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { getStore } from "../../../../lib/data";
import { aiConfigured, collectCandidates, editCandidates, kindMix } from "../../../../lib/feed/pipeline";

export const maxDuration = 60;

const BUDGET_MS = 52_000; // leave room for the writes and the response
const AI_LIMIT = 12; // entries the AI can edit within the budget
const LIGHT_LIMIT = 12; // light items per day: enough to refresh, not enough to flood

const envSchema = z.object({ CRON_SECRET: z.string().min(16) });
const headers = { "Cache-Control": "no-store" };

function authorized(request: Request): boolean {
  const env = envSchema.safeParse({ CRON_SECRET: process.env.CRON_SECRET });
  if (!env.success) return false;
  const expected = Buffer.from(`Bearer ${env.data.CRON_SECRET}`);
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export async function GET(request: Request) {
  if (!authorized(request)) return Response.json({ error: "unauthorized" }, { status: 401, headers });
  const startedAt = Date.now();
  try {
    const store = getStore();
    const existing = await store.listFeed("marketing", { limit: 2000 });
    const mode = aiConfigured() ? "ai" : "light";

    const candidates = await collectCandidates({
      limit: mode === "ai" ? AI_LIMIT : LIGHT_LIMIT,
      existingUrls: existing.map((i) => i.sourceUrl),
      fetchTimeoutMs: 8_000,
      enrichTimeoutMs: 6_000,
    });
    const remaining = BUDGET_MS - (Date.now() - startedAt);
    const report = await editCandidates(candidates.selected, {
      mode,
      concurrency: 4,
      signal: AbortSignal.timeout(Math.max(1_000, remaining)),
      lightFallback: true,
    });

    let written = 0;
    if (store.kind === "db") {
      const known = new Set(existing.map((i) => i.id));
      for (const item of report.items) {
        if (known.has(item.id)) continue;
        await store.createFeedItem(item);
        written++;
      }
    } else {
      console.info(`[cron/feed] mock store: ${report.items.length} items not written`, report.items.map((i) => i.title));
    }

    const summary = {
      mode,
      store: store.kind,
      fetched: candidates.fetched,
      selected: candidates.selected.length,
      selectedByHint: candidates.hintMix,
      kept: report.items.length,
      keptByKind: kindMix(report.items),
      prompts: report.prompts,
      lightFallbacks: report.lightFallbacks,
      dropped: report.dropped.length,
      failed: report.failed.length,
      written,
      failingSources: candidates.sources.filter((s) => s.status !== "ok").map((s) => `${s.id}: ${s.status}`),
      ms: Date.now() - startedAt,
    };
    console.info("[cron/feed]", JSON.stringify(summary));
    return Response.json(summary, { headers });
  } catch (error) {
    console.error("[cron/feed] failed", error);
    return Response.json({ error: "feed refresh failed" }, { status: 500, headers });
  }
}
