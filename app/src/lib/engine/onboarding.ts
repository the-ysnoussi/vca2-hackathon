/**
 * The MVP's onboarding, for real (no script): a new employee account per visitor, the quiz saved on the server,
 * the profile-analyst agent's analysis (3 + 3 criteria, skills already acquired, first training), and the training
 * that follows a validated skill. The quiz and the analysis live in the survey answers (keys `quiz`, `analysis`),
 * so the tutor and the lessons see them too. Server-only.
 */
import "server-only";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { QUIZ_MARKETING, type QuizItem } from "@/components/flow/assessment";
import { runJsonAgent } from "../agents/run";
import { getStore } from "../data";
import type { RoadmapNode, Session, User } from "../types";
import { buildLearnerContext } from "./context";
import { EngineError, getRoadmapForUser } from "./index";
import { asAiUnavailable } from "./lessons";

/** The MVP's one role: a marketing officer at Halden & Rocher. */
export const MVP_COMPANY_ID = "co-halden-rocher";
export const MVP_ROLE_ID = "role-marketing";
export const MVP_QUIZ: QuizItem[] = QUIZ_MARKETING;

/** The expected answer of each quiz question (index into options), null when every answer is fine (the tools). */
const EXPECTED: (number | null)[] = [null, 1, 1, 2, 1];

export const FirstNameSchema = z
  .string()
  .trim()
  .min(2, "Écris ton prénom (2 lettres au moins).")
  .max(30, "30 caractères au maximum.")
  .regex(/^[\p{L}][\p{L}' -]*$/u, "Seulement des lettres, des espaces, des tirets ou des apostrophes.");

export async function createMvpEmployee(firstName: string): Promise<User> {
  // « camille » → « Camille », « jean-marc » → « Jean-Marc »
  const name = FirstNameSchema.parse(firstName).replace(/(^|[\s'-])(\p{L})/gu, (_, sep: string, c: string) => sep + c.toUpperCase());
  const id = `user-mvp-${randomUUID().slice(0, 12)}`;
  return getStore().createUser({
    id,
    name,
    email: `${id}@halden-rocher.example`,
    access: "employee",
    companyId: MVP_COMPANY_ID,
    roleId: MVP_ROLE_ID,
  });
}

// ---------- Quiz ----------

export const QuizAnswersSchema = z
  .array(z.union([z.number().int().min(0).max(20), z.array(z.number().int().min(0).max(20)).max(20), z.null()]))
  .length(MVP_QUIZ.length);
export type QuizAnswers = z.infer<typeof QuizAnswersSchema>;

function optionText(item: QuizItem, i: number): string | null {
  const o = item.options[i];
  if (o === undefined) return null;
  return typeof o === "string" ? o : `${o.label} : ${o.text}`;
}

/** The quiz as the agent and the tutor read it: question, answer given, expected answer. */
function quizLines(answers: QuizAnswers) {
  return MVP_QUIZ.map((item, q) => {
    const a = answers[q];
    const given = a === null ? null : (Array.isArray(a) ? a : [a]).map((i) => optionText(item, i)).filter(Boolean).join(" ; ") || null;
    const expected = EXPECTED[q];
    return {
      question: `${item.skill} : ${item.title}`,
      answer: given,
      expected: expected === null ? null : optionText(item, expected),
      correct: expected === null || a === null ? null : a === expected,
    };
  });
}

export async function saveQuiz(answers: QuizAnswers, actor: Session): Promise<void> {
  if (actor.access !== "employee") throw new EngineError("forbidden", "Only employees take the quiz");
  const parsed = QuizAnswersSchema.safeParse(answers);
  if (!parsed.success) throw new EngineError("invalid", "Invalid quiz answers");
  const lines = quizLines(parsed.data);
  // a new quiz starts a new analysis
  await getStore().saveSurvey(actor.userId, { quiz: JSON.stringify(lines) });
}

// ---------- Analysis ----------

const Line = z.object({ label: z.string(), detail: z.string().min(2).max(160) });
/** Some models wrap the object in one key ({"analyse": {...}}): unwrap it before checking. */
const unwrap = (v: unknown): unknown => {
  if (!v || typeof v !== "object" || Array.isArray(v) || "you" in v) return v;
  const values = Object.values(v);
  return values.length === 1 && values[0] && typeof values[0] === "object" ? unwrap(values[0]) : v;
};
const ProfileAnalysisSchema = z.preprocess(
  unwrap,
  z.object({
    you: z.array(Line).length(3),
    firm: z.array(Line).length(3),
    acquired: z.array(z.string()).max(10),
    first: z.string(),
    why: z.string().min(10).max(600),
  }),
);

export interface ProfileAnalysis {
  you: { label: string; detail: string }[];
  firm: { label: string; detail: string }[];
  acquired: string[];
  first: string;
  why: string;
}

const YOU_LABELS = ["Tes compétences acquises", "Tes points à renforcer", "Tes points forts à pousser"];
const FIRM_LABELS = ["Les objectifs 2027 du cabinet", "Ce qu’on attend de ton rôle aujourd’hui", "Les outils et workflows du cabinet"];

async function readSurvey(userId: string) {
  return (await getStore().getSurvey(userId))?.answers ?? null;
}

export async function hasQuiz(userId: string): Promise<boolean> {
  return typeof (await readSurvey(userId))?.quiz === "string";
}

export async function getAnalysis(userId: string): Promise<ProfileAnalysis | null> {
  const raw = (await readSurvey(userId))?.analysis;
  if (typeof raw !== "string") return null;
  try {
    return JSON.parse(raw) as ProfileAnalysis;
  } catch {
    return null;
  }
}

/** Steps whose parents are all in `done` (or have none), not done themselves. */
function unlocked(nodes: RoadmapNode[], done: Set<string>): RoadmapNode[] {
  return nodes.filter((n) => !done.has(n.id) && n.parentIds.every((p) => done.has(p)));
}

const inFlight = new Map<string, Promise<ProfileAnalysis>>();

/** Runs the analysis once per employee (cached in the survey); marks the acquired skills done. */
export async function analyseProfile(actor: Session): Promise<ProfileAnalysis> {
  if (actor.access !== "employee") throw new EngineError("forbidden", "Only employees are analysed");
  const cached = await getAnalysis(actor.userId);
  if (cached) return cached;
  const running = inFlight.get(actor.userId);
  if (running) return running;
  const job = runAnalysis(actor).finally(() => inFlight.delete(actor.userId));
  inFlight.set(actor.userId, job);
  return job;
}

async function runAnalysis(actor: Session): Promise<ProfileAnalysis> {
  const userId = actor.userId;
  const survey = await readSurvey(userId);
  if (typeof survey?.quiz !== "string") throw new EngineError("invalid", "Quiz first");
  const [roadmap, context] = await Promise.all([
    getRoadmapForUser(userId),
    buildLearnerContext(userId, { query: "objectifs 2027 du cabinet, attentes du poste, outils et workflows marketing" }),
  ]);
  if (!roadmap || !context) throw new EngineError("forbidden", "No role");
  const nodes = roadmap.nodes;
  const byId = new Map(nodes.map((n) => [n.id, n]));

  let output: z.output<typeof ProfileAnalysisSchema>;
  try {
    output = await runJsonAgent(
      "profile-analyst",
      {
        quiz: JSON.parse(survey.quiz),
        skills: nodes.map((n) => ({ id: n.id, title: n.title, depth: n.depth, parents: n.parentIds, recent: n.isNew })),
      },
      ProfileAnalysisSchema,
      { contextAppendix: context.text },
    );
  } catch (error) {
    throw asAiUnavailable(error);
  }

  // Code keeps the agent honest: known basic skills only, parents included (a skill is never acquired without them).
  const acquired = new Set<string>();
  const add = (id: string) => {
    const n = byId.get(id);
    if (!n || n.depth > 1 || acquired.has(id)) return;
    n.parentIds.forEach(add);
    acquired.add(id);
  };
  output.acquired.forEach(add);
  const open = unlocked(nodes, acquired);
  const first = open.find((n) => n.id === output.first) ?? open.find((n) => n.isNew) ?? open[0];
  if (!first) throw new EngineError("invalid", "Nothing left to learn");

  const analysis: ProfileAnalysis = {
    you: output.you.map((l, i) => ({ label: YOU_LABELS[i], detail: l.detail.replace(/\.$/, "") })),
    firm: output.firm.map((l, i) => ({ label: FIRM_LABELS[i], detail: l.detail.replace(/\.$/, "") })),
    acquired: nodes.filter((n) => acquired.has(n.id)).map((n) => n.id),
    first: first.id,
    why: first.id === output.first ? output.why : "C’est la compétence la plus utile aux objectifs du cabinet parmi celles que tu peux ouvrir maintenant.",
  };

  const store = getStore();
  const now = new Date().toISOString();
  for (const id of analysis.acquired) {
    await store.upsertProgress({ userId, stepId: id, status: "done", score: 1, startedAt: now, completedAt: now });
  }
  await store.saveSurvey(userId, { ...survey, analysis: JSON.stringify(analysis) });
  return analysis;
}

// ---------- After a validated skill ----------

/** The training after `doneStepId`: an unlocked skill that builds on it first, else the shallowest unlocked one. */
export function nextAfter(nodes: RoadmapNode[], doneStepId: string): RoadmapNode | null {
  const open = nodes.filter((n) => n.status === "available" || n.status === "in_progress");
  return open.find((n) => n.parentIds.includes(doneStepId)) ?? [...open].sort((a, b) => a.depth - b.depth)[0] ?? null;
}
