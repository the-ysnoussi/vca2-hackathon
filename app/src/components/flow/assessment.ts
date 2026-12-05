// Onboarding data the design lane shows until the engine serves it: job titles, the analysis, the first training.
import type { Gender, Role } from './content';

/* ---------- painted objects for each role skill (order = role.skills) ---------- */
const MKT_SKILL_ART = ['step-mkt-brief-ia', 'step-mkt-variantes', 'step-mkt-mesure', 'step-mkt-voix'];
export const skillArt = (role: Role, i: number) =>
  role.id === 'marketing' ? `/skills/${MKT_SKILL_ART[i]}.webp` : `/skills/tier-${Math.min(i, 3)}.webp`;

/** Skills with their faceted object painted (public/skills/<stepId>.webp). */
const PAINTED = new Set(
  ['brief-ia', 'voix', 'verifier', 'variantes', 'veille', 'donnees', 'visuels', 'persona', 'calendrier', 'prompts', 'geo', 'pipeline', 'agents', 'mesure', 'gouvernance'].map(
    (k) => `step-mkt-${k}`,
  ),
);
export const stepArt = (stepId: string, depth: number) =>
  PAINTED.has(stepId) ? `/skills/${stepId}.webp` : `/skills/tier-${Math.min(depth, 3)}.webp`;

export const JOB: Record<string, Record<Gender, string>> = {
  marketing: { F: 'Chargée de marketing', H: 'Chargé de marketing' },
  dev: { F: 'Développeuse', H: 'Développeur' },
  conseil: { F: 'Consultante', H: 'Consultant' },
  commercial: { F: 'Commerciale', H: 'Commercial' },
  ops: { F: 'Cheffe de projet', H: 'Chef de projet' },
};

/** Deck role id → the engine's field id (src/data/mock/steps.json). */
export const FIELD_OF: Record<string, string> = {
  marketing: 'marketing',
  dev: 'developpement',
  conseil: 'conseil',
  commercial: 'commercial',
  ops: 'operations',
};

/* ---------- the analysis: the employee's profile against the firm's needs ---------- */
export const ANALYSIS = {
  you: [
    { label: 'Ton questionnaire de profil', detail: '38 réponses, rempli le 28 novembre' },
    { label: 'Ton poste et tes tâches', detail: 'événements, webinaires, contenus' },
    { label: 'Les outils que tu utilises', detail: 'Notion, HubSpot, LinkedIn, ChatGPT' },
  ],
  firm: [
    { label: 'Les objectifs 2027 du cabinet', detail: 'leads LinkedIn, étude trimestrielle' },
    { label: 'La politique d’usage de l’IA', detail: 'données clients, relectures' },
    { label: 'Ce qui change dans ton métier', detail: '17 sources lues chaque matin' },
  ],
  status: [
    'Lecture de ton profil…',
    'Lecture des objectifs du cabinet…',
    'Comparaison avec les outils de l’équipe…',
    'Vérification de la politique IA…',
    'Choix de ta première formation…',
  ],
};

/** The first training the analysis picks, per field. Marketing has its lesson written in advance (Nora's demo). */
export const FIRST: Record<string, { stepId: string; why: string }> = {
  marketing: {
    stepId: 'step-mkt-calendrier',
    why: 'C’est là que l’écart est le plus grand : ton équipe doit publier une étude chaque trimestre, et la rédaction prend encore un quart de ton temps.',
  },
};
