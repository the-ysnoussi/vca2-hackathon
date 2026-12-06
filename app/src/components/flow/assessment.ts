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
  // the employee: what they master, what to work on, what to push further
  you: [
    { label: 'Tes compétences acquises', detail: 'brief, vérification, veille, voix de la marque' },
    { label: 'Tes points à renforcer', detail: 'calendrier éditorial, mesure de l’impact' },
    { label: 'Tes points forts à pousser', detail: 'rédaction, ton sobre et précis' },
  ],
  // the firm: the training is built on these three, so it is specific to this company
  firm: [
    { label: 'Les objectifs 2027 du cabinet', detail: 'une étude par trimestre, des rendez-vous dirigeants' },
    { label: 'Ce qu’on attend de ton rôle aujourd’hui', detail: 'piloter l’IA sur toute la chaîne de contenus' },
    { label: 'Les outils et workflows du cabinet', detail: 'Microsoft 365, Copilot, HubSpot, Brevo' },
  ],
  status: [
    'Lecture de tes compétences acquises…',
    'Repérage de tes points à renforcer et de tes points forts…',
    'Lecture des objectifs 2027 du cabinet…',
    'Ce qu’on attend de ton rôle, avec les outils de l’équipe…',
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

/* ---------- the quiz before the analysis: what the employee already knows how to do ---------- */
export type QuizItem =
  | { kind: 'choice' | 'multi'; skill: string; title: string; hint: string; options: string[] }
  | { kind: 'compare'; skill: string; title: string; hint: string; options: { label: string; text: string; result?: string }[] };

export const QUIZ: QuizItem[] = [
  { kind: 'multi', skill: 'Tes outils', title: 'Avec quels outils travailles-tu chaque semaine ?', hint: 'Plusieurs réponses possibles.',
    options: ['Microsoft 365 (Teams, Outlook, SharePoint)', 'Copilot, ChatGPT ou Le Chat de Mistral', 'HubSpot ou Salesforce',
      'Brevo pour les newsletters', 'Agorapulse pour LinkedIn', 'Canva', 'WordPress pour le site'] },
  { kind: 'compare', skill: 'Briefer l’IA', title: 'Tu annonces le webinaire du 12 mars aux directeurs financiers de PME. Quel brief donnes-tu à l’assistant ?',
    hint: 'Sous chaque brief, ce que l’assistant t’a renvoyé.',
    options: [
      { label: 'Brief A', text: 'Fais un post LinkedIn pour notre webinaire sur l’IA.',
        result: 'L’IA révolutionne le monde des affaires ! Ne manquez pas notre webinaire exceptionnel sur l’innovation. #IA #Futur #Transformation' },
      { label: 'Brief B', text: 'Post LinkedIn de 80 mots. Webinaire jeudi 12 mars, 11 h, 45 min : « Clôturer ses comptes plus vite avec l’IA ». Cible : directeurs financiers de PME des Hauts-de-France. Vouvoiement, ton sobre. Accroche sur leur problème, pas sur l’IA. Pas de hashtags.',
        result: 'Clôture mensuelle : combien de jours vos équipes passent-elles encore à rapprocher des fichiers ? Jeudi 12 mars à 11 h, en 45 minutes, nos associés montrent ce que trois PME de la région ont automatisé, et ce qu’elles gardent à la main. Lien d’inscription en commentaire.' },
    ] },
  { kind: 'choice', skill: 'Vérifier l’IA', title: 'L’assistant a écrit : « 87 % des PME qui l’ont adoptée ont doublé leur croissance. » Que fais-tu ?',
    hint: 'Un seul choix.',
    options: ['Je publie, le chiffre est parlant', 'Je cherche la source ; sans source, je retire la phrase', 'J’arrondis à 85 % pour rester prudente', 'Je demande à l’assistant s’il est sûr'] },
  { kind: 'choice', skill: 'Mesurer', title: 'Objectif : obtenir des rendez-vous avec des dirigeants de PME. Quel indicateur suis-tu en premier ?',
    hint: 'Un seul choix.',
    options: ['Les impressions du post', 'Le taux de clic', 'Les rendez-vous obtenus pour 100 visites de la page', 'Les abonnés gagnés'] },
  { kind: 'compare', skill: 'Voix de la marque', title: 'Laquelle de ces phrases sonne comme Halden & Rocher ?',
    hint: 'La voix du cabinet : sobre, précise, au service du client.',
    options: [
      { label: 'Version A', text: 'L’IA va TOUT changer pour votre PME. Ne ratez pas le train !' },
      { label: 'Version B', text: 'Trois ateliers pour décider où l’IA vous fait gagner du temps, et où elle ne doit pas entrer.' },
      { label: 'Version C', text: 'Notre offre IA disruptive révolutionne la croissance des PME.' },
    ] },
];
