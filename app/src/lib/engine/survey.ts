import type { SurveyQuestion } from "../types";

/** The onboarding survey: short (under 2 minutes), feeds the tutor and the starting point on the roadmap. */
export const SURVEY_QUESTIONS: SurveyQuestion[] = [
  {
    id: "experience",
    kind: "single",
    label: "Depuis combien de temps tu fais ce métier ?",
    options: [
      { value: "lt1", label: "Moins d'un an" },
      { value: "1to3", label: "1 à 3 ans" },
      { value: "3to7", label: "3 à 7 ans" },
      { value: "gt7", label: "Plus de 7 ans" },
    ],
    required: true,
  },
  {
    id: "ai_comfort",
    kind: "scale",
    label: "À quel point tu es à l'aise avec les outils d'IA aujourd'hui ?",
    scaleMax: 5,
    scaleLabels: { min: "Je découvre", max: "Je les utilise tous les jours" },
    required: true,
  },
  {
    id: "ai_tools",
    kind: "multi",
    label: "Lesquels tu utilises déjà au travail ?",
    help: "Coche tout ce qui s'applique.",
    options: [
      { value: "chat_assistant", label: "Un assistant conversationnel (Claude, ChatGPT, Mistral…)" },
      { value: "image_gen", label: "Génération d'images" },
      { value: "writing", label: "Aide à la rédaction" },
      { value: "data", label: "Analyse de données" },
      { value: "automation", label: "Automatisations (workflows, agents)" },
      { value: "none", label: "Aucun pour l'instant" },
    ],
    required: true,
  },
  {
    id: "time_sinks",
    kind: "multi",
    label: "Qu'est-ce qui te prend le plus de temps dans ta semaine ?",
    options: [
      { value: "writing", label: "Rédiger (posts, briefs, mails)" },
      { value: "reporting", label: "Préparer des reportings" },
      { value: "research", label: "Faire de la veille et des recherches" },
      { value: "meetings", label: "Les réunions et la coordination" },
      { value: "production", label: "Produire des visuels ou des supports" },
    ],
    required: true,
  },
  {
    id: "goal",
    kind: "single",
    label: "Ton objectif pour les prochains mois ?",
    options: [
      { value: "faster", label: "Gagner du temps sur l'exécution" },
      { value: "strategy", label: "Prendre plus de place sur la stratégie" },
      { value: "new_skills", label: "Maîtriser les nouveaux outils de mon métier" },
      { value: "evolve", label: "Évoluer vers un nouveau poste" },
    ],
    required: true,
  },
  {
    id: "learning_style",
    kind: "single",
    label: "Tu apprends le mieux comment ?",
    options: [
      { value: "doing", label: "En faisant, sur un vrai cas" },
      { value: "watching", label: "En regardant quelqu'un faire" },
      { value: "reading", label: "En lisant un tuto clair" },
    ],
    required: true,
  },
  {
    id: "context",
    kind: "text",
    label: "Un projet ou un sujet sur lequel tu bosses en ce moment ?",
    help: "Facultatif. Le tuteur s'en servira pour te donner des exemples concrets.",
    required: false,
  },
];
