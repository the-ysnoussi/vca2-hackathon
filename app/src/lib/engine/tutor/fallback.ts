/** Pure, no I/O. Used when the AI provider is unavailable: same tone, no invented specifics. */
import type { RoadmapNode, TutorContext } from "../../types";

const nextStep = (ctx: TutorContext): RoadmapNode | undefined =>
  ctx.roadmap.nodes.find((n) => n.status === "in_progress") ?? ctx.roadmap.nodes.find((n) => n.status === "available");

const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

const matches = (text: string, keywords: string[]) => keywords.some((k) => text.includes(k));

export function fallbackAnswer(message: string, ctx: TutorContext): string {
  const text = normalize(message);
  const step = nextStep(ctx);
  const workflow = ctx.company.workflows.find((w) => ctx.role.workflowIds.includes(w.id)) ?? ctx.company.workflows[0];
  const latest = ctx.latestFeed[0];
  const intro = "Je n'arrive pas à joindre mon moteur IA à l'instant : je te réponds avec ce que je sais de ton parcours, en plus court.";

  if (matches(text, ["utilise ici", "utiliser ici", "chez nous", "dans mon quotidien", "concretement"])) {
    return [
      intro,
      workflow
        ? `Le plus simple est de partir d'un vrai processus de ${ctx.company.name}, par exemple « ${workflow.name} ». Quelle tâche de ce processus tu refais le plus souvent ? Prends-la, et essaie de la confier à l'IA en lui donnant le contexte complet : tu me montres ton essai ensuite.`
        : `Le plus simple est de partir d'une tâche que tu refais souvent chez ${ctx.company.name} et de la confier à l'IA avec le contexte complet.`,
      step ? `L'étape « ${step.title} » de ta carte est faite pour ça.` : "",
    ]
      .filter(Boolean)
      .join("\n\n");
  }

  if (matches(text, ["par ou commencer", "commencer", "demarrer", "debut", "premier pas"])) {
    return step
      ? `${intro}\n\nCommence par « ${step.title} » : c'est l'étape la plus proche de toi sur ta carte. Ouvre-la, regarde la première leçon, et reviens me poser tes questions.`
      : `${intro}\n\nOuvre ta carte et choisis l'étape qui te parle le plus : tu peux avancer dans l'ordre que tu veux tant qu'elle est disponible.`;
  }

  if (matches(text, ["nouvel outil", "nouveau", "nouveaute", "c'est quoi", "cest quoi", "quoi ce"])) {
    return latest
      ? `${intro}\n\nLa dernière nouveauté de ton domaine est « ${latest.title} ». ${latest.summary}\n\nTu retrouves le détail dans Le fil.`
      : `${intro}\n\nIl n'y a rien de nouveau dans ton domaine pour le moment. Regarde Le fil, il se met à jour dès qu'une nouveauté arrive.`;
  }

  return [
    intro,
    "Dis-moi en une phrase ce que tu essaies de faire, et sur quelle tâche : dès que ma connexion revient, je pourrai t'aider pas à pas.",
    step ? `En attendant, ta prochaine étape sur la carte est « ${step.title} ».` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}
