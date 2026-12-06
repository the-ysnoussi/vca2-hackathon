/**
 * Learner context builder (contract, wave 2.2 signatures). C2 implements it. Plain code, no AI.
 * Assembles, as French text sections with ids, what an agent must know to teach this learner:
 * company card + KB passages for the topic + the learner (role, tasks with time shares, workflow steps owned,
 * survey wrapped as data, level, progress, last grades) + the field (step, linked feed items, latest feed).
 */
import "server-only";
import { getStore } from "../data";
import rolesJson from "../../data/company/roles.json";
import workflowsJson from "../../data/company/workflows.json";
import { loadKb, searchKb, type KbDoc, type KbHit } from "../kb";
import { SURVEY_QUESTIONS } from "./survey";
import { getEmployeeOverview, getFeedForUser, getRoadmapForUser } from "./index";
import type { FeedItem, RoadmapNode, SurveyAnswers } from "../types";

export interface LearnerTopic {
  stepId?: string;
  feedItemId?: string;
  /** free text (a tutor question) */
  query?: string;
}

export interface LearnerContext {
  userId: string;
  /** the appendix passed to runJsonAgent / the tutor (≈ 6k tokens max) */
  text: string;
  kbDocIds: string[];
  feedItemIds: string[];
  approxTokens: number;
}

const BUDGET_CHARS = 24_000; // ≈ 6000 tokens at ≈ 4 chars/token
const KB_MIN_HITS = 1;
const FEED_MIN = 2;

interface DatasetRole {
  id: string;
  title: string;
  dept: string;
  tasks: { task_fr: string; time_share: number }[];
}
interface DatasetWorkflow {
  id: string;
  name: string;
  steps: { id: string; name: string; owner_role: string; inputs: string[]; outputs: string[] }[];
}
const DATASET_ROLES = rolesJson as unknown as DatasetRole[];
const DATASET_WORKFLOWS = workflowsJson as unknown as DatasetWorkflow[];

/** Free text from users or the web goes in as data: no angle brackets, no line-break tricks, bounded. */
function clean(text: string, max = 400): string {
  return text.replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, max);
}

function datasetRoleId(companyRoleId: string): string {
  return companyRoleId.replace(/^role-/, "");
}

function surveyLines(answers: SurveyAnswers): string[] {
  const lines: string[] = [];
  for (const q of SURVEY_QUESTIONS) {
    const raw = answers[q.id];
    if (raw === undefined) continue;
    const label = (v: string) => q.options?.find((o) => o.value === v)?.label ?? v;
    const value = Array.isArray(raw)
      ? raw.map((v) => clean(label(String(v)), 120)).join(", ")
      : typeof raw === "number"
        ? `${raw}/${q.scaleMax ?? 5}`
        : clean(label(raw), 400);
    if (value) lines.push(`- ${clean(q.label, 160)} → ${value}`);
  }
  // MVP onboarding quiz (lib/engine/onboarding.ts): work situations, the answer given and whether it was the expected one
  if (typeof answers.quiz === "string") {
    try {
      for (const l of JSON.parse(answers.quiz) as { question: string; answer: string | null; correct: boolean | null }[]) {
        const verdict = l.correct === null ? "" : l.correct ? " (bonne réponse)" : " (réponse à revoir)";
        lines.push(`- Quiz · ${clean(l.question, 200)} → ${clean(l.answer ?? "sans réponse", 300)}${verdict}`);
      }
    } catch {
      // not ours: ignore
    }
  }
  return lines;
}

/** Company card facts that live in the KB (positioning, offer names), found by doc id. */
function companyFromKb(): { positioning: string; offers: string[] } {
  const docs = loadKb();
  const overview = docs.find((d) => d.id === "co-overview")?.body ?? "";
  const m = overview.match(/## En une phrase\s+([\s\S]*?)(?:\n## |$)/);
  const positioning = clean(m?.[1] ?? "", 380);
  const offersBody = docs.find((d) => d.id === "co-offers")?.body ?? "";
  const offers = [...offersBody.matchAll(/^- \*\*(.+?)\*\*/gm)].map((x) => x[1]);
  return { positioning, offers };
}

function stepLine(node: RoadmapNode): string {
  return `- ${clean(node.title, 120)} (${node.id})`;
}

function renderKb(hits: KbHit[]): string {
  const ids = [...new Set(hits.map((h) => h.docId))];
  const head = `## Passages de la base de connaissances (id: ${ids.join(", ") || "aucun"})`;
  if (hits.length === 0) return `${head}\nAucun passage pertinent pour ce sujet.`;
  const blocks = hits.map((h) => `### [${h.docId}] ${h.docTitle} › ${h.section}\n${h.text.slice(0, 1800)}`);
  return `${head}\n${blocks.join("\n\n")}`;
}

const WORK_DOCS_MAX = 2;
const WORK_DOC_CHARS = 4_000;
const TRAINING_NOTES = /\n## Notes pour la formation[\s\S]*$/;

function isCorpus(doc: KbDoc): boolean {
  return doc.tags.includes("corpus");
}

/**
 * The 1-2 corpus documents (real working documents of the learner's department) most relevant to the topic.
 * Their "Notes pour la formation" section lists the planted flaws: the learner and the tutor never see it here.
 */
function pickWorkDocs(query: string, departments: string[]): KbDoc[] {
  const corpus = new Map(loadKb().filter((d) => isCorpus(d) && departments.includes(d.department)).map((d) => [d.id, d]));
  if (corpus.size === 0) return [];
  const ranked = [...new Set(searchKb(query, { departments, k: 300 }).map((h) => h.docId))];
  return ranked.flatMap((id) => corpus.get(id) ?? []).slice(0, WORK_DOCS_MAX);
}

function renderWorkDocs(docs: KbDoc[]): string {
  const head = `## Documents de travail (id: ${docs.map((d) => d.id).join(", ")})`;
  const blocks = docs.map((d) => {
    const body = d.body.replace(TRAINING_NOTES, "").replace(/^# .*\n+/, "").trim();
    return `### [${d.id}] ${d.title}\n${body.slice(0, WORK_DOC_CHARS)}`;
  });
  return `${head}\n${blocks.join("\n\n")}`;
}

function renderFeed(items: FeedItem[]): string {
  const head = "## Le fil récent";
  if (items.length === 0) return `${head}\nRien de récent.`;
  return `${head}\n${items.map((f) => `- ${clean(f.title, 140)} (${clean(f.sourceName ?? "Équipe contenu", 60)}) ${f.sourceUrl ?? ""}`.trim()).join("\n")}`;
}

/** null when the user has no role / company (not an employee). */
export async function buildLearnerContext(userId: string, topic: LearnerTopic): Promise<LearnerContext | null> {
  const store = getStore();
  const overview = await getEmployeeOverview(userId);
  if (!overview?.role || !overview.user.companyId) return null;
  const { user, role } = overview;
  const company = await store.getCompany(user.companyId!);
  if (!company) return null;

  const [roadmap, feed, survey, attempts] = await Promise.all([
    getRoadmapForUser(userId),
    getFeedForUser(userId, { limit: 120 }),
    store.getSurvey(userId),
    store.listAttempts(userId),
  ]);
  const nodes = roadmap?.nodes ?? [];
  const dsRoleId = datasetRoleId(role.id);
  const dsRole = DATASET_ROLES.find((r) => r.id === dsRoleId) ?? null;

  // ---- the subject ----
  const step = topic.stepId ? (nodes.find((n) => n.id === topic.stepId) ?? (await store.getStep(topic.stepId))) : null;
  const feedItem = topic.feedItemId ? await store.getFeedItem(topic.feedItemId) : null;
  const linkedFeed = step ? feed.filter((f) => f.stepId === step.id) : [];
  const query = [
    step ? `${step.title} ${step.description}` : "",
    feedItem ? `${feedItem.title} ${feedItem.summary}` : "",
    topic.query ?? "",
  ].join(" ");
  const subjectLines: string[] = [];
  if (step) {
    subjectLines.push(`Étape : ${clean(step.title, 160)} (${step.id})`, clean(step.description, 500));
    const status = nodes.find((n) => n.id === step.id)?.status;
    if (status) subjectLines.push(`Statut pour l'apprenant·e : ${status}`);
    if (linkedFeed.length > 0) {
      subjectLines.push("Éléments du fil liés à cette étape :");
      for (const f of linkedFeed) subjectLines.push(`- ${clean(f.title, 140)} (${f.id}) ${f.sourceUrl ?? ""}`.trim());
    }
  }
  if (feedItem) {
    subjectLines.push(
      `Élément du fil : ${clean(feedItem.title, 160)} (${feedItem.id})`,
      clean(feedItem.summary, 600),
      `Source : ${clean(feedItem.sourceName ?? "Équipe contenu", 60)} ${feedItem.sourceUrl ?? ""}`.trim(),
    );
  }
  if (topic.query) subjectLines.push(`Question de l'apprenant·e : ${clean(topic.query, 600)}`);
  if (subjectLines.length === 0) subjectLines.push("Aucun sujet précis.");

  // ---- static sections ----
  const kbCompany = companyFromKb();
  const companySection = [
    "## Entreprise",
    `${company.name}, ${clean(company.sector, 120)}. Cabinet fictif créé pour la démo.`,
    kbCompany.positioning ? `Positionnement : ${kbCompany.positioning}` : "",
    company.objectives.length ? `Objectifs :\n${company.objectives.map((o) => `- ${clean(o, 200)}`).join("\n")}` : "",
    kbCompany.offers.length ? `Offres : ${kbCompany.offers.join(" · ")}` : "",
    company.stack.length ? `Outils : ${company.stack.join(", ")}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const learnerSection = [
    "## L'apprenant·e",
    `Nom : ${clean(user.name, 80)}`,
    `Poste : ${clean(role.title, 80)} (domaine ${overview.field?.name ?? role.fieldId})`,
    `Niveau : ${overview.level}/5, ${overview.doneCount} étapes faites sur ${overview.totalCount}`,
    survey
      ? `<reponses_employe>\n${surveyLines(survey.answers).join("\n") || "Aucune réponse."}\n</reponses_employe>`
      : "Questionnaire d'accueil non rempli : suppose un niveau intermédiaire et demande-lui.",
  ].join("\n");

  const tasksSection = [
    "## Ses tâches",
    dsRole && dsRole.tasks.length
      ? dsRole.tasks.map((t) => `- ${clean(t.task_fr, 200)} (${Math.round(t.time_share * 100)} % du temps)`).join("\n")
      : "Tâches non renseignées.",
  ].join("\n");

  const owned = DATASET_WORKFLOWS.flatMap((wf) =>
    wf.steps.filter((s) => s.owner_role === dsRoleId).map((s) => ({ wf, s })),
  );
  const workflowSection = [
    "## Ses étapes de workflow",
    owned.length
      ? owned
          .map(({ wf, s }) => `- ${wf.name} › ${s.name} (${wf.id} ${s.id}) : ${s.inputs.join(", ") || "—"} → ${s.outputs.join(", ") || "—"}`)
          .join("\n")
      : "Aucune étape de workflow à son nom.",
  ].join("\n");

  const done = nodes.filter((n) => n.status === "done");
  const inProgress = nodes.filter((n) => n.status === "in_progress");
  const titleOf = (id: string) => nodes.find((n) => n.id === id)?.title ?? id;
  const lastGrades = attempts
    .filter((a) => a.grade)
    .slice(0, 3)
    .map((a) => `- ${clean(titleOf(a.stepId), 100)} : ${Math.round((a.grade?.overall ?? 0) * 100)} % (maîtrise ${Math.round((a.grade?.mastery ?? 0) * 100)} %)`);
  const progressSection = [
    "## Son parcours",
    `Faites : ${done.length ? "\n" + done.map(stepLine).join("\n") : "aucune"}`,
    `En cours : ${inProgress.length ? "\n" + inProgress.map(stepLine).join("\n") : "aucune"}`,
    `Dernières notes : ${lastGrades.length ? "\n" + lastGrades.join("\n") : "aucune"}`,
  ].join("\n");

  const subjectSection = ["## Le sujet", ...subjectLines].join("\n");

  // ---- KB hits and feed, trimmed to the budget ----
  const departments = [dsRole?.dept ?? role.fieldId, role.fieldId];
  // corpus docs are served whole by pickWorkDocs, never as passages (their training notes must not leak)
  const corpusIds = new Set(loadKb().filter(isCorpus).map((d) => d.id));
  let hits = searchKb(query, { roles: [dsRoleId], departments, k: 14 })
    .filter((h) => !corpusIds.has(h.docId))
    .slice(0, 6);
  let workDocs = pickWorkDocs(query, departments);
  let latest = feed.slice(0, 5);
  const assemble = (): string =>
    [
      companySection,
      renderKb(hits),
      ...(workDocs.length ? [renderWorkDocs(workDocs)] : []),
      learnerSection,
      tasksSection,
      workflowSection,
      progressSection,
      subjectSection,
      renderFeed(latest),
    ].join("\n\n");

  let text = assemble();
  while (text.length > BUDGET_CHARS && workDocs.length > 1) {
    workDocs = workDocs.slice(0, -1); // working documents are trimmed first
    text = assemble();
  }
  while (text.length > BUDGET_CHARS && hits.length > KB_MIN_HITS) {
    hits = hits.slice(0, -1); // hits are sorted best first: drop the lowest score
    text = assemble();
  }
  while (text.length > BUDGET_CHARS && latest.length > FEED_MIN) {
    latest = latest.slice(0, -1); // oldest first
    text = assemble();
  }
  if (text.length > BUDGET_CHARS) {
    workDocs = [];
    text = assemble();
  }
  if (text.length > BUDGET_CHARS) {
    hits = hits.slice(0, 0);
    text = assemble();
  }

  const feedItemIds = [...new Set([...linkedFeed.map((f) => f.id), ...(feedItem ? [feedItem.id] : []), ...latest.map((f) => f.id)])];
  return {
    userId,
    text,
    kbDocIds: [...new Set([...hits.map((h) => h.docId), ...workDocs.map((d) => d.id)])],
    feedItemIds,
    approxTokens: Math.ceil(text.length / 4),
  };
}
