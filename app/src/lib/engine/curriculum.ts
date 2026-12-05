/**
 * Curriculum proposals (wave 2.2). curriculum-scout reads the field's recent feed + roadmap + company objectives
 * and proposes new steps; a supplier (or admin) approves (→ a real roadmap step, available now) or rejects.
 * Code orchestrates: gather inputs → one agent call → validate every id → store. The agent never writes.
 */
import "server-only";
import { z } from "zod";
import { runJsonAgent } from "../agents/run";
import { getStore } from "../data";
import type { CurriculumProposal, FeedItem, RoadmapStep, Session } from "../types";
import { addRoadmapStep, EngineError } from "./index";
import { canWriteContent } from "./publish";

const WINDOW_DAYS = 14;
const MAX_FEED_ITEMS = 60;
const MAX_PROPOSALS = 3;
const MIN_FEED_ITEMS = 2;

const proposalSchema = z.object({
  title: z.string().trim().min(4).max(160),
  description: z.string().trim().min(10).max(800),
  parentIds: z.array(z.string()).max(5).default([]),
  feedItemIds: z.array(z.string()).min(2).max(10),
  whyNow: z.string().trim().min(10).max(800),
});
const outputSchema = z.object({ proposals: z.array(proposalSchema).max(MAX_PROPOSALS) });

function requireWriter(actor: Session): void {
  if (!canWriteContent(actor)) throw new EngineError("forbidden", "Only supplier or admin may manage proposals");
}

const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

function recentFeed(items: FeedItem[], nowMs: number): FeedItem[] {
  const since = nowMs - WINDOW_DAYS * 24 * 60 * 60 * 1000;
  return items
    .filter((item) => Date.parse(item.publishedAt) >= since)
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
    .slice(0, MAX_FEED_ITEMS);
}

function agentInput(fieldName: string, steps: RoadmapStep[], feed: FeedItem[], objectives: string[], now: Date) {
  return {
    domaine: fieldName,
    date: now.toISOString().slice(0, 10),
    objectifs_entreprise: objectives,
    carte_actuelle: steps.map((s) => ({
      id: s.id,
      title: s.title,
      description: s.description,
      depth: s.depth,
      parentIds: s.parentIds,
    })),
    fil_des_14_derniers_jours: feed.map((f) => ({
      id: f.id,
      title: f.title,
      summary: f.summary,
      kind: f.kind,
      url: f.sourceUrl,
      publishedAt: f.publishedAt.slice(0, 10),
    })),
  };
}

/** supplier | admin. Runs the agent and stores 0–3 pending proposals (invalid ids and duplicates are dropped). */
export async function runCurriculumScout(fieldId: string, actor: Session): Promise<CurriculumProposal[]> {
  requireWriter(actor);
  const store = getStore();
  const field = await store.getField(fieldId);
  if (!field) throw new EngineError("not_found", "Unknown field");

  const now = new Date();
  const [steps, feedAll, companies, pending] = await Promise.all([
    store.listSteps(fieldId),
    store.listFeed(fieldId, { limit: 120 }),
    store.listCompanies(),
    store.listProposals({ fieldId, status: "pending" }),
  ]);
  const feed = recentFeed(feedAll, now.getTime());
  if (feed.length < MIN_FEED_ITEMS) return []; // nothing to read: say none rather than call the agent

  const objectives = [...new Set(companies.flatMap((c) => c.objectives))].slice(0, 12);
  const output = await runJsonAgent(
    "curriculum-scout",
    agentInput(field.name, steps, feed, objectives, now),
    outputSchema,
    { contextAppendix: `Objectifs des entreprises clientes :\n${objectives.map((o) => `- ${o}`).join("\n") || "- (non renseignés)"}` },
  );

  const stepIds = new Set(steps.map((s) => s.id));
  const feedIds = new Set(feed.map((f) => f.id));
  const known = new Set([...steps.map((s) => s.title), ...pending.map((p) => p.title)].map(normalize));

  const created: CurriculumProposal[] = [];
  for (const proposal of output.proposals) {
    const parentIds = [...new Set(proposal.parentIds)].filter((id) => stepIds.has(id));
    const feedItemIds = [...new Set(proposal.feedItemIds)].filter((id) => feedIds.has(id));
    const title = normalize(proposal.title);
    if (feedItemIds.length < MIN_FEED_ITEMS || known.has(title)) continue;
    known.add(title);
    created.push(
      await store.createProposal({
        fieldId,
        title: proposal.title,
        description: proposal.description,
        parentIds,
        feedItemIds,
        whyNow: proposal.whyNow,
      }),
    );
  }
  return created;
}

/** supplier | admin */
export async function listProposals(
  actor: Session,
  opts?: { fieldId?: string; status?: CurriculumProposal["status"] },
): Promise<CurriculumProposal[]> {
  requireWriter(actor);
  return getStore().listProposals(opts);
}

/** supplier | admin. Approving creates the step (with optional edits) and links the proposal to it. */
export async function decideProposal(
  proposalId: string,
  decision: "approve" | "reject",
  actor: Session,
  edits?: { title?: string; description?: string; parentIds?: string[] },
): Promise<{ proposal: CurriculumProposal; step: RoadmapStep | null }> {
  requireWriter(actor);
  const store = getStore();
  const current = await store.getProposal(proposalId);
  if (!current) throw new EngineError("not_found", "Unknown proposal");
  if (current.status !== "pending") throw new EngineError("invalid", "Proposal already decided");
  const decidedAt = new Date().toISOString();

  if (decision === "reject") {
    const proposal = await store.updateProposal(proposalId, { status: "rejected", decidedBy: actor.userId, decidedAt });
    return { proposal, step: null };
  }

  // The step is created first: if it fails (unknown parent…), the proposal stays pending and can be retried.
  const step = await addRoadmapStep(
    {
      fieldId: current.fieldId,
      title: edits?.title?.trim() || current.title,
      description: edits?.description?.trim() || current.description,
      parentIds: edits?.parentIds ?? current.parentIds,
    },
    actor,
  );
  const proposal = await store.updateProposal(proposalId, {
    status: "approved",
    decidedBy: actor.userId,
    decidedAt,
    createdStepId: step.id,
  });
  return { proposal, step };
}
