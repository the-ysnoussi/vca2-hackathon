/**
 * Pure text builders for the tutor, no I/O and no server-only import (unit-testable, runnable with tsx).
 * The tutor's behaviour lives in lib/agents/prompts/tutor.ts; this file only renders DATA for the <contexte> block:
 * the active lesson, and a compact learner context used when the full context builder is unavailable.
 */
import type { LessonMap, LessonPlan, LessonSection, RoadmapNode, StationTeaching, SurveyAnswers, TutorContext } from "../../types";
import { SURVEY_QUESTIONS } from "../survey";

const MAX_FEED_ITEMS = 5;
const MAX_STEPS_PER_GROUP = 8;
const MAX_FREE_TEXT = 400;
const MAX_SECTION_CHARS = 900;

/** Free text from the employee is data: strip anything that could close our wrapper tag, cap its length. */
function sanitize(text: string, max = MAX_FREE_TEXT): string {
  return text.replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, max);
}

function bullets(items: string[], empty: string): string {
  return items.length ? items.map((item) => `- ${item}`).join("\n") : `- ${empty}`;
}

function describeAnswer(questionId: string, value: SurveyAnswers[string]): string | null {
  const question = SURVEY_QUESTIONS.find((q) => q.id === questionId);
  if (!question) return null;
  const labelOf = (v: string) => question.options?.find((o) => o.value === v)?.label ?? sanitize(v);
  let rendered: string;
  if (Array.isArray(value)) rendered = value.map(labelOf).join(", ");
  else if (typeof value === "number") rendered = `${value} sur ${question.scaleMax ?? 5}`;
  else rendered = question.kind === "text" ? sanitize(value) : labelOf(value);
  return rendered ? `${sanitize(question.label)} → ${rendered}` : null;
}

function surveySection(ctx: TutorContext): string {
  if (!ctx.survey) return "Cette personne n'a pas encore rempli le questionnaire d'accueil.";
  const lines = Object.entries(ctx.survey.answers)
    .map(([id, value]) => describeAnswer(id, value))
    .filter((line): line is string => line !== null);
  return ["<reponses_employe>", lines.join("\n") || "(aucune réponse)", "</reponses_employe>"].join("\n");
}

function stepLines(nodes: RoadmapNode[]): string[] {
  return nodes.slice(0, MAX_STEPS_PER_GROUP).map((n) => `${n.title}${n.isNew ? " (nouveau)" : ""} : ${n.description}`);
}

/**
 * Compact learner context from the engine's overview, in the same section style as the full context builder.
 * Used only when buildLearnerContext fails: the tutor stays useful instead of going silent.
 */
export function compactLearnerContext(ctx: TutorContext): string {
  const { company, role, field, user, overview, roadmap } = ctx;
  const byStatus = (status: RoadmapNode["status"]) => roadmap.nodes.filter((n) => n.status === status);
  const roleWorkflows = company.workflows.filter((w) => role.workflowIds.includes(w.id));
  const workflows = roleWorkflows.length ? roleWorkflows : company.workflows;
  const tools = [...new Set([...company.stack, ...role.tools])];
  const feed = ctx.latestFeed.slice(0, MAX_FEED_ITEMS);

  return [
    `## Entreprise
${company.name}, secteur : ${company.sector}.
Objectifs :
${bullets(company.objectives, "non renseignés")}
Outils : ${tools.join(", ") || "non renseignés"}.
Processus de ce poste :
${bullets(
  workflows.map((w) => `${w.name} : ${w.description}`),
  "non renseignés",
)}`,
    `## L'apprenant·e
${user.name}, ${role.title} (domaine : ${field.name}). Niveau ${overview.level} sur 5, ${overview.doneCount} étape(s) terminée(s) sur ${overview.totalCount}.
${surveySection(ctx)}`,
    `## Son parcours
Terminées :
${bullets(
  byStatus("done").map((n) => n.title),
  "aucune pour l'instant",
)}
En cours :
${bullets(stepLines(byStatus("in_progress")), "aucune")}
Disponibles :
${bullets(stepLines(byStatus("available")), "aucune pour l'instant")}`,
    `## Le fil récent
${bullets(
  feed.map((f) => `${f.title} (${f.kind}) : ${sanitize(f.summary, 240)}${f.sourceUrl ? ` ${f.sourceUrl}` : ""}`),
  "rien de nouveau",
)}`,
  ].join("\n\n");
}

function sectionLine(section: LessonSection): string {
  const head = `- ${section.kind} « ${sanitize(section.title, 120)} »`;
  if (section.kind === "exercise" && section.exercise) {
    const { instructions, deliverable, workflowStep } = section.exercise;
    return `${head} : ${sanitize(instructions, MAX_SECTION_CHARS)} Livrable : ${sanitize(deliverable, 200)}${workflowStep ? ` (dans : ${sanitize(workflowStep, 120)})` : ""}`;
  }
  const question = section.question ? ` Question posée : ${sanitize(section.question, 300)}` : "";
  return `${head} : ${sanitize(section.body, 400)}${question}`;
}

/** The "Leçon en cours" block the tutor prompt refers to. Answer keys are left out: the tutor coaches, it doesn't hand them over. */
export function activeLessonSection(plan: LessonPlan, stepTitle: string): string {
  return [
    `## Leçon en cours (étape « ${sanitize(stepTitle, 160)} »)`,
    `Objectif : ${sanitize(plan.objective, 300)}`,
    `Pourquoi pour cette personne : ${sanitize(plan.whyForYou, 300)}`,
    "Sections :",
    ...plan.sections.map(sectionLine),
    "Grille d'évaluation :",
    ...plan.rubric.map((r) => `- ${sanitize(r.criterion, 120)} : ${sanitize(r.whatGoodLooksLike, 240)}`),
  ].join("\n");
}

/**
 * The « Leçon en cours » block for a lesson v2 session: the map, the active station's idea and lesson text, the work
 * instruction and the check prompt. The correct option and the work object's answer keys are never included.
 */
export function activeStationSection(map: LessonMap, stationId: string | null, teaching: StationTeaching | null): string {
  const station = map.stations.find((s) => s.id === stationId);
  const lines = [
    "## Leçon en cours",
    `Objectif : ${sanitize(map.objective, 300)}`,
    `Carte de la leçon : ${map.stations.map((s) => sanitize(s.title, 80)).join(" → ")}`,
  ];
  if (station) {
    lines.push(`Station active : « ${sanitize(station.title, 120)} »`, `Idée de la station : ${sanitize(station.idea, 300)}`);
    if (teaching) {
      lines.push(
        `Texte de la leçon : ${sanitize(teaching.lesson, MAX_SECTION_CHARS)}`,
        `Consigne de l'exercice : ${sanitize(teaching.workObject.instruction, 300)}`,
        `Question de vérification : ${sanitize(teaching.check.prompt, 300)}`,
      );
    } else {
      lines.push("L'apprenant n'a pas encore répondu à la question d'ouverture de cette station.");
    }
  }
  lines.push("Aide à comprendre sans donner la bonne réponse de la vérification.");
  return lines.join("\n");
}
