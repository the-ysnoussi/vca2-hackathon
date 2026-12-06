/**
 * Lesson v2 generation: planLesson (lesson-planner → LessonMap) and answerOpening (opening answer → StationTeaching).
 * Code orchestrates: the agents only fill JSON, this file validates, repairs what is fixable and caches.
 */
import "server-only";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { modelForTier, runJsonAgent } from "../agents/run";
import { AiUnavailableError } from "../ai";
import { getStore } from "../data";
import sessionsJson from "../../data/lessons/sessions.json";
import type {
  ChoiceOption,
  FeedItem,
  LessonMap,
  LessonSource,
  LessonStation,
  RoadmapNode,
  Session,
  StationTeaching,
  WorkObject,
  WorkObjectKind,
} from "../types";
import { buildLearnerContext, type LearnerContext } from "./context";
import { EngineError, getFeedForUser, getRoadmapForUser } from "./index";
import { StepIdSchema } from "./lesson-schemas";

interface SessionsFile {
  maps: LessonMap[];
  teachings: StationTeaching[];
}
const SESSIONS = sessionsJson as unknown as SessionsFile;

const MIN_STATIONS = 4;
const MAX_STATIONS = 6;
const OPTION_IDS = ["a", "b", "c"] as const;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// ---------- Schemas ----------

const text = (max: number) => z.string().trim().min(1).max(max);
const nullableText = (max: number) => z.string().trim().max(max).nullish().transform((v) => v || null);

const OptionSchema = z.object({ id: text(8), label: text(300) });
const OptionsSchema = z.array(OptionSchema).min(3).max(4);

export const PlannerSchema = z.object({
  objective: text(400),
  companyObjective: text(500),
  whyForYou: text(700),
  minutes: z.coerce.number().min(5).max(40),
  stations: z
    .array(
      z.object({
        id: text(80),
        title: text(120),
        kind: z.enum(["foundation", "station", "goal"]),
        requires: z.array(text(80)).max(8).nullish().transform((v) => v ?? []),
        idea: text(400),
        workObject: z.enum(["flag", "compare", "order", "ai-answer"]),
        feedItemIds: z.array(text(120)).max(3).nullish().transform((v) => v ?? []),
        opening: z.object({ prompt: text(400), options: OptionsSchema }),
      }),
    )
    .min(MIN_STATIONS)
    .max(MAX_STATIONS),
  finalExercise: z.object({
    title: text(200),
    instructions: text(2500),
    deliverable: text(400),
    workflowStep: nullableText(200),
  }),
  rubric: z
    .array(z.object({ id: text(60), criterion: text(300), whatGoodLooksLike: text(600) }))
    .min(3)
    .max(4),
  sources: z
    .array(z.object({ kind: z.enum(["feed", "kb"]), refId: text(120), label: text(200), url: nullableText(600) }))
    .max(8),
});
export type PlannerOutput = z.infer<typeof PlannerSchema>;

const CheckSchema = z.object({
  prompt: text(900),
  options: OptionsSchema,
  correctOptionId: text(8),
  explanation: text(900),
});

const FlagSchema = z.object({
  kind: z.literal("flag"),
  instruction: text(300),
  sentences: z.array(z.object({ id: text(20), text: text(500), flawed: z.boolean(), why: text(500) })).min(4).max(7),
});
const CompareSchema = z.object({
  kind: z.literal("compare"),
  instruction: text(300),
  a: z.object({ label: text(60), text: text(900) }),
  b: z.object({ label: text(60), text: text(900) }),
  better: z.enum(["a", "b"]),
  why: text(600),
});
const OrderSchema = z.object({
  kind: z.literal("order"),
  instruction: text(300),
  items: z.array(z.object({ id: text(20), text: text(400) })).min(4).max(6),
  explanation: text(700),
});
const AiAnswerSchema = z.object({
  kind: z.literal("ai-answer"),
  instruction: text(300),
  question: text(500),
  variants: z
    .array(z.object({ id: text(20), label: text(80), text: text(900), cited: z.boolean(), assistantAnswer: text(1200) }))
    .min(2)
    .max(3),
  why: text(700),
});
const WORK_OBJECT_SCHEMAS = {
  flag: FlagSchema,
  compare: CompareSchema,
  order: OrderSchema,
  "ai-answer": AiAnswerSchema,
} as const;

/** The teacher's output for a station whose work object is `kind`; semantic rules are checked here so a bad reply is retried. */
export function teachingSchemaFor(kind: WorkObjectKind) {
  return z
    .object({
      lesson: text(1400),
      workObject: WORK_OBJECT_SCHEMAS[kind],
      check: CheckSchema,
      repair: text(700),
    })
    .superRefine((out, ctx) => {
      const issue = (path: (string | number)[], message: string) => ctx.addIssue({ code: "custom", path, message });
      if (out.lesson.split(/\s+/).length > 190) issue(["lesson"], "la leçon dépasse 150 mots");
      const checkIds = out.check.options.map((o) => o.id);
      if (!checkIds.includes(out.check.correctOptionId)) issue(["check", "correctOptionId"], "correctOptionId doit être l'id d'une option");
      const wo = out.workObject;
      if (wo.kind === "flag") {
        const flawed = wo.sentences.filter((s) => s.flawed).length;
        if (flawed < 1 || flawed === wo.sentences.length) issue(["workObject", "sentences"], "il faut au moins une phrase fautive et au moins une saine");
        if (new Set(wo.sentences.map((s) => s.id)).size !== wo.sentences.length) issue(["workObject", "sentences"], "ids de phrases dupliqués");
      }
      if (wo.kind === "order" && new Set(wo.items.map((i) => i.id)).size !== wo.items.length) issue(["workObject", "items"], "ids d'étapes dupliqués");
      if (wo.kind === "ai-answer") {
        if (wo.variants.filter((v) => v.cited).length !== 1) issue(["workObject", "variants"], "exactement une variante doit avoir cited: true");
        if (new Set(wo.variants.map((v) => v.id)).size !== wo.variants.length) issue(["workObject", "variants"], "ids de variantes dupliqués");
      }
    });
}

// ---------- Access ----------

function learnerIdFor(actor: Session, forUserId?: string): string {
  if (actor.access === "employee") return actor.userId;
  if (actor.access === "admin" && forUserId) return forUserId;
  throw new EngineError("forbidden", "Only employees (or an admin for an employee) have lessons");
}

async function accessibleStep(stepId: string, userId: string): Promise<RoadmapNode> {
  const roadmap = await getRoadmapForUser(userId);
  if (!roadmap) throw new EngineError("forbidden", "No role assigned");
  const node = roadmap.nodes.find((n) => n.id === stepId);
  if (!node) throw new EngineError("not_found", "Unknown step for this learner");
  if (node.status === "locked") throw new EngineError("locked", "Step is locked");
  return node;
}

function asAiUnavailable(error: unknown): Error {
  if (error instanceof AiUnavailableError || error instanceof EngineError) return error;
  console.error("[lesson-v2] agent failed", error);
  return new AiUnavailableError("The agent did not return a usable result", { cause: error });
}

// ---------- Map normalisation ----------

function slugify(raw: string, fallback: string): string {
  const slug = raw
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return SLUG.test(slug) ? slug : fallback;
}

function normalizeOptions(options: ChoiceOption[], what: string): ChoiceOption[] {
  if (options.length < OPTION_IDS.length) throw new Error(`${what}: fewer than 3 options`);
  return OPTION_IDS.map((id, i) => ({ id, label: options[i].label }));
}

/** Stable topological order (original order preferred); throws on a cycle. */
function topoSort(stations: LessonStation[]): LessonStation[] {
  const done = new Set<string>();
  const out: LessonStation[] = [];
  let remaining = stations;
  while (remaining.length > 0) {
    const ready = remaining.find((s) => s.requires.every((r) => done.has(r)));
    if (!ready) throw new Error("lesson map has a dependency cycle");
    out.push(ready);
    done.add(ready.id);
    remaining = remaining.filter((s) => s !== ready);
  }
  return out;
}

/** Unique slugs, requires limited to known other stations, backwards order, 3 options, one final goal. Throws when unfixable. */
export function normalizeStations(raw: PlannerOutput["stations"]): LessonStation[] {
  const idMap = new Map<string, string>();
  const used = new Set<string>();
  raw.forEach((s, i) => {
    let id = slugify(s.id, `station-${i + 1}`);
    while (used.has(id)) id = `${id}-${i + 1}`;
    used.add(id);
    idMap.set(s.id, id);
  });
  let stations: LessonStation[] = raw.map((s) => {
    const id = idMap.get(s.id) as string;
    const requires = [...new Set(s.requires.map((r) => idMap.get(r)).filter((r): r is string => !!r && r !== id))];
    return {
      id,
      title: s.title,
      kind: s.kind,
      requires,
      idea: s.idea,
      workObject: s.workObject,
      feedItemIds: s.feedItemIds,
      opening: { prompt: s.opening.prompt, options: normalizeOptions(s.opening.options, `station ${id}`) },
    };
  });
  stations = topoSort(stations);
  const last = stations.length - 1;
  stations = stations.map((s, i) => {
    if (i === last) return { ...s, kind: "goal" as const };
    return s.kind === "goal" ? { ...s, kind: "station" as const } : s;
  });
  return stations;
}

// ---------- The week's real feed for a skill ----------

const STOP = new Set(["avec", "dans", "pour", "sans", "plus", "leur", "leurs", "cette", "faire", "tout", "tous", "comme", "entre", "vers", "être", "votre", "notre", "from", "with", "that", "this", "your", "what"]);
const fold = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/**
 * The real feed items most useful to teach this skill: keyword overlap with the skill, real sources first, techniques and
 * tools before news, recent first. These are the "new things in AI for the job" the lesson must be built on.
 */
async function skillFeed(userId: string, node: RoadmapNode, limit = 10): Promise<FeedItem[]> {
  const items = await getFeedForUser(userId, { limit: 150 });
  const words = [...new Set(fold(`${node.title} ${node.description}`).split(/[^a-z0-9]+/))].filter((w) => w.length > 3 && !STOP.has(w));
  const now = Date.now();
  const score = (f: FeedItem): number => {
    const text = fold(`${f.title} ${f.summary} ${f.tags.join(" ")}`);
    let s = words.reduce((acc, w) => acc + (text.includes(w) ? 2 : 0), 0);
    if (f.sourceId) s += 3; // real, ingested news over our seeded demo items
    if (f.kind === "skill" || f.kind === "tool" || f.kind === "prompt" || f.kind === "repo") s += 1.5;
    s += Math.max(0, 3 - (now - Date.parse(f.publishedAt)) / (5 * 86_400_000));
    return s;
  };
  return [...items].sort((a, b) => score(b) - score(a)).slice(0, limit);
}

const feedForPrompt = (f: FeedItem) => ({
  id: f.id,
  kind: f.kind,
  title: f.title,
  summary: f.summary,
  whyItMatters: f.body?.startsWith("Pourquoi ça compte : ") ? f.body.slice(21) : null,
  source: f.sourceName,
  url: f.sourceUrl,
  date: f.publishedAt.slice(0, 10),
});

async function verifiedSources(
  raw: PlannerOutput["sources"],
  context: LearnerContext,
  feed: FeedItem[] = [],
  stations: LessonStation[] = [],
): Promise<LessonSource[]> {
  const store = getStore();
  const seen = new Set<string>();
  const out: LessonSource[] = [];
  for (const source of raw) {
    const key = `${source.kind}:${source.refId}`;
    if (seen.has(key)) continue;
    if (source.kind === "kb" && context.kbDocIds.includes(source.refId)) {
      out.push({ kind: "kb", refId: source.refId, label: source.label, url: null });
      seen.add(key);
    } else if (source.kind === "feed" && (context.feedItemIds.includes(source.refId) || feed.some((f) => f.id === source.refId))) {
      const item = await store.getFeedItem(source.refId);
      if (item) {
        out.push({ kind: "feed", refId: item.id, label: source.label, url: item.sourceUrl });
        seen.add(key);
      }
    }
  }
  // Every feed item a station is anchored on is a source of the lesson, even if the planner forgot to list it.
  for (const id of new Set(stations.flatMap((st) => st.feedItemIds ?? []))) {
    const item = feed.find((f) => f.id === id);
    if (item && !seen.has(`feed:${id}`)) {
      out.push({ kind: "feed", refId: id, label: item.title, url: item.sourceUrl });
      seen.add(`feed:${id}`);
    }
  }
  return out;
}

// ---------- planLesson ----------

const planInFlight = new Map<string, Promise<LessonMap>>();

export async function planLessonImpl(
  stepId: string,
  actor: Session,
  opts?: { forUserId?: string; regenerate?: boolean },
): Promise<LessonMap> {
  const id = StepIdSchema.safeParse(stepId);
  if (!id.success) throw new EngineError("invalid", "Invalid step id");
  if (opts?.regenerate && actor.access !== "admin") throw new EngineError("forbidden", "Only an admin regenerates a lesson");
  const userId = learnerIdFor(actor, opts?.forUserId);
  const node = await accessibleStep(id.data, userId);
  const store = getStore();

  if (!opts?.regenerate) {
    const cached = await store.getLessonMap(userId, node.id);
    if (cached) return cached;
  }

  const key = `${userId}:${node.id}`;
  const running = planInFlight.get(key);
  if (running) return running;
  const job = buildMap(userId, node, !!opts?.regenerate).finally(() => planInFlight.delete(key));
  planInFlight.set(key, job);
  return job;
}

async function buildMap(userId: string, node: RoadmapNode, regenerate: boolean): Promise<LessonMap> {
  const context = await buildLearnerContext(userId, { stepId: node.id });
  if (!context) throw new EngineError("forbidden", "No learner context for this user");

  const feed = await skillFeed(userId, node);
  let output: PlannerOutput;
  try {
    output = await runJsonAgent(
      "lesson-planner",
      { step: { id: node.id, title: node.title, description: node.description }, feed: feed.map(feedForPrompt) },
      PlannerSchema,
      { contextAppendix: context.text },
    );
  } catch (error) {
    throw asAiUnavailable(error);
  }

  let stations: LessonStation[];
  try {
    const feedIds = new Set(feed.map((f) => f.id));
    stations = normalizeStations(output.stations).map((st) => ({ ...st, feedItemIds: (st.feedItemIds ?? []).filter((id) => feedIds.has(id)) }));
  } catch (error) {
    console.error("[lesson-v2] unusable map", error);
    throw new AiUnavailableError("The planner returned an invalid lesson map", { cause: error });
  }
  if (new Set(output.rubric.map((r) => r.id)).size !== output.rubric.length) {
    output.rubric = output.rubric.map((r, i) => ({ ...r, id: `${slugify(r.id, "critere")}-${i + 1}` }));
  }

  const map: LessonMap = {
    id: `lmap-${randomUUID()}`,
    userId,
    stepId: node.id,
    objective: output.objective,
    companyObjective: output.companyObjective,
    whyForYou: output.whyForYou,
    stations,
    finalExercise: output.finalExercise,
    rubric: output.rubric,
    sources: await verifiedSources(output.sources, context, feed, stations),
    minutes: Math.round(output.minutes),
    model: modelForTier("fast"),
    generatedAt: new Date().toISOString(),
  };
  const store = getStore();
  if (regenerate) await store.resetLesson(userId, node.id);
  const saved = await store.saveLessonMap(map);
  // The first station is prepared for every answer while the learner reads the map.
  if (saved.stations[0]) prefetchStation(userId, node, saved, saved.stations[0]);
  return saved;
}

// ---------- answerOpening ----------

const teachInFlight = new Map<string, Promise<StationTeaching>>();

function pregeneratedTeaching(userId: string, stepId: string, stationId: string, optionId: string): StationTeaching | null {
  return (
    SESSIONS.teachings.find(
      (t) => t.userId === userId && t.stepId === stepId && t.stationId === stationId && t.openingOptionId === optionId,
    ) ?? null
  );
}

async function mapFor(userId: string, stepId: string): Promise<LessonMap | null> {
  return (await getStore().getLessonMap(userId, stepId)) ?? SESSIONS.maps.find((m) => m.userId === userId && m.stepId === stepId) ?? null;
}

export async function answerOpeningImpl(stepId: string, stationId: string, optionId: string, actor: Session): Promise<StationTeaching> {
  const id = StepIdSchema.safeParse(stepId);
  if (!id.success || !z.string().trim().min(1).max(80).safeParse(stationId).success || !z.string().trim().min(1).max(8).safeParse(optionId).success) {
    throw new EngineError("invalid", "Invalid opening answer");
  }
  if (actor.access !== "employee") throw new EngineError("forbidden", "Only employees answer opening questions");
  const userId = actor.userId;
  const node = await accessibleStep(id.data, userId);

  const map = await mapFor(userId, node.id);
  if (!map) throw new EngineError("not_found", "No lesson map for this step yet");
  const station = map.stations.find((s) => s.id === stationId);
  if (!station) throw new EngineError("not_found", "Unknown station");
  if (!station.opening.options.some((o) => o.id === optionId)) throw new EngineError("invalid", "Unknown option");

  const store = getStore();
  await store.addLessonEvent({ userId, stepId: node.id, stationId, type: "opening_answered", data: { optionId } });

  // While the learner works on this station, the next one is prepared for every possible answer.
  const index = map.stations.findIndex((s) => s.id === stationId);
  const next = map.stations[index + 1];
  if (next) prefetchStation(userId, node, map, next);
  return teachingJob(userId, node, map, station, optionId);
}

/** One shared job per (learner, step, station, answer): cache → pre-generated → station-teacher. */
function teachingJob(userId: string, node: RoadmapNode, map: LessonMap, station: LessonStation, optionId: string): Promise<StationTeaching> {
  const key = `${userId}:${node.id}:${station.id}:${optionId}`;
  const running = teachInFlight.get(key);
  if (running) return running;
  const job = (async () =>
    (await getStore().getStationTeaching(userId, node.id, station.id, optionId)) ??
    pregeneratedTeaching(userId, node.id, station.id, optionId) ??
    buildTeaching(userId, node, map, station, optionId))().finally(() => teachInFlight.delete(key));
  teachInFlight.set(key, job);
  return job;
}

/** Fire-and-forget: prepares a station for all its opening answers (a failure only means it is generated on demand). */
function prefetchStation(userId: string, node: RoadmapNode, map: LessonMap, station: LessonStation): void {
  for (const option of station.opening.options) {
    teachingJob(userId, node, map, station, option.id).catch((error) => console.error("[lesson-v2] prefetch failed", station.id, option.id, error));
  }
}

/** The cited variant must contain a sentence copied verbatim from its text, so the UI can highlight it. */
function ensureQuotedPassage(wo: WorkObject): WorkObject {
  if (wo.kind !== "ai-answer") return wo;
  const variants = wo.variants.map((v) => {
    if (!v.cited) return v;
    const sentences = v.text.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter((s) => s.length > 15);
    if (sentences.some((s) => v.assistantAnswer.includes(s))) return v;
    const quote = sentences[0] ?? v.text;
    return { ...v, assistantAnswer: `${quote} ${v.assistantAnswer}` };
  });
  return { ...wo, variants };
}

async function buildTeaching(
  userId: string,
  node: RoadmapNode,
  map: LessonMap,
  station: LessonStation,
  optionId: string,
): Promise<StationTeaching> {
  const context = await buildLearnerContext(userId, { stepId: node.id });
  if (!context) throw new EngineError("forbidden", "No learner context for this user");
  const chosen = station.opening.options.find((o) => o.id === optionId) as ChoiceOption;

  const input = {
    map: {
      objective: map.objective,
      stations: map.stations.map((s) => ({ id: s.id, title: s.title, kind: s.kind, idea: s.idea })),
    },
    station: {
      id: station.id,
      title: station.title,
      idea: station.idea,
      workObject: station.workObject,
      openingQuestion: station.opening.prompt,
    },
    choice: { optionId: chosen.id, label: chosen.label },
    otherOptions: station.opening.options.filter((o) => o.id !== optionId),
    feed: (await Promise.all((station.feedItemIds ?? []).map((id) => getStore().getFeedItem(id))))
      .filter((f): f is FeedItem => f !== null)
      .map(feedForPrompt),
  };

  let output: z.infer<ReturnType<typeof teachingSchemaFor>>;
  try {
    output = await runJsonAgent("station-teacher", input, teachingSchemaFor(station.workObject), { contextAppendix: context.text });
  } catch (error) {
    throw asAiUnavailable(error);
  }

  const teaching: StationTeaching = {
    userId,
    stepId: node.id,
    stationId: station.id,
    openingOptionId: optionId,
    lesson: output.lesson,
    workObject: ensureQuotedPassage(output.workObject),
    check: { ...output.check, options: normalizeCheckOptions(output.check.options, output.check.correctOptionId) },
    repair: output.repair,
    model: modelForTier("fast"),
    generatedAt: new Date().toISOString(),
  };
  return getStore().saveStationTeaching(teaching);
}

/** Keeps the option ids as given (the correct one is referenced by id); only trims to 3 keeping the correct one. */
function normalizeCheckOptions(options: ChoiceOption[], correctId: string): ChoiceOption[] {
  if (options.length <= OPTION_IDS.length) return options;
  const correct = options.find((o) => o.id === correctId);
  const others = options.filter((o) => o.id !== correctId).slice(0, OPTION_IDS.length - 1);
  return options.filter((o) => o === correct || others.includes(o));
}
