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
type Analysis = {
  you: { label: string; detail: string }[];
  firm: { label: string; detail: string }[];
  status: string[];
};

const ANALYSIS_MARKETING: Analysis = {
  you: [
    { label: 'Tes compétences acquises', detail: 'brief, vérification, veille, voix de la marque' },
    { label: 'Tes points à renforcer', detail: 'être cité par les assistants IA, mesure de l’impact' },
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

const ANALYSIS_DEV: Analysis = {
  you: [
    { label: 'Tes compétences acquises', detail: 'relecture de code, contexte donné à l’assistant' },
    { label: 'Tes points à renforcer', detail: 'des tests qui attrapent les vraies erreurs' },
    { label: 'Tes points forts à pousser', detail: 'intégrations HubSpot, découpage des tâches' },
  ],
  firm: [
    { label: 'Les objectifs 2027 du cabinet', detail: 'une proposition en 5 jours au lieu de 10' },
    { label: 'Ce qu’on attend de ton rôle aujourd’hui', detail: 'livrer plus vite sans baisser la qualité' },
    { label: 'Les outils et workflows du cabinet', detail: 'GitHub, VS Code, Copilot, HubSpot' },
  ],
  status: ANALYSIS_MARKETING.status,
};

export const ANALYSIS = ANALYSIS_MARKETING;
export const analysisFor = (roleId: string | undefined): Analysis => (roleId === 'dev' ? ANALYSIS_DEV : ANALYSIS_MARKETING);

/** The first training the analysis picks, per field. Marketing has its lesson written in advance (Nora's demo). */
export const FIRST: Record<string, { stepId: string; why: string }> = {
  marketing: {
    stepId: 'step-mkt-geo',
    why: 'C’est nouveau ce mois-ci : les dirigeants posent leurs questions à ChatGPT ou Copilot avant de chercher un cabinet. Si l’assistant ne cite pas Halden & Rocher, le cabinet n’existe pas pour eux.',
  },
  dev: {
    stepId: 'step-dev-tests',
    why: 'C’est là que l’écart est le plus grand : les tests écrits par l’assistant passent du premier coup, et personne ne vérifie qu’ils attrapent une vraie erreur.',
  },
};

/** The course that follows the first one, per field (shown on the map once the first is finished). */
export const NEXT: Record<string, { stepId: string; why: string }> = {
  marketing: {
    stepId: 'step-mkt-calendrier',
    why: 'Tu sais maintenant écrire une page qu’un assistant peut citer. Prochaine étape : en produire une par mois sans y passer tes journées, avec un calendrier où l’IA prépare les premiers jets.',
  },
};

/* ---------- the quiz before the analysis: what the employee already knows how to do ---------- */
export type QuizItem =
  | { kind: 'choice' | 'multi'; skill: string; title: string; hint: string; options: string[] }
  | { kind: 'compare'; skill: string; title: string; hint: string; options: { label: string; text: string; result?: string }[] };

export const QUIZ_MARKETING: QuizItem[] = [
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

const QUIZ_DEV: QuizItem[] = [
  { kind: 'multi', skill: 'Tes outils', title: 'Avec quels outils travailles-tu chaque semaine ?', hint: 'Plusieurs réponses possibles.',
    options: ['Un assistant IA (Claude, ChatGPT, un assistant dans l’éditeur…)', 'GitHub et ses pull requests', 'Un outil d’intégration continue', 'HubSpot et son API', 'Un éditeur comme VS Code'] },
  { kind: 'compare', skill: 'Donner du contexte', title: 'Pour ajouter la remise de volume à l’outil de propositions, quelle demande fais-tu à l’assistant ?',
    hint: 'Choisis celle qui donnera le code le plus facile à relire.',
    options: [
      { label: 'Demande A', text: 'Ajoute la remise de volume au calcul du prix.' },
      { label: 'Demande B', text: 'Dans pricing.ts, ajoute la remise de volume : 5 % dès 10 jours, 10 % dès 20. Écris d’abord le test, respecte les conventions du dépôt, ne touche ni à la TVA ni au forfait minimum.' },
    ] },
  { kind: 'choice', skill: 'Tester', title: 'Les tests écrits par l’assistant passent tous du premier coup. Que fais-tu ?',
    hint: 'Un seul choix.',
    options: ['Je fusionne, tout est vert', 'Je casse volontairement le code pour vérifier qu’un test échoue', 'Je lui demande d’écrire plus de tests', 'Je regarde seulement la couverture'] },
  { kind: 'choice', skill: 'Dépendances', title: 'L’assistant ajoute un paquet que tu ne connais pas, « fast-pricing-kit ». Que fais-tu ?',
    hint: 'Un seul choix.',
    options: ['Je l’installe, ça compile', 'Je vérifie qu’il existe, qui le maintient, et si on en a vraiment besoin', 'Je demande à l’assistant s’il est sûr', 'Je l’installe sur une branche et je regarde si les tests passent'] },
  { kind: 'choice', skill: 'Secrets', title: 'Une erreur affiche une clé d’API dans la trace, et tu veux de l’aide de l’assistant. Que fais-tu ?',
    hint: 'Un seul choix.',
    options: ['Je colle la trace entière', 'Je retire la clé et les données de client avant de coller', 'Je colle tout, puis je change la clé', 'Je décris l’erreur de mémoire'] },
];

export const QUIZ = QUIZ_MARKETING;
export const quizFor = (roleId: string | undefined): QuizItem[] => (roleId === 'dev' ? QUIZ_DEV : QUIZ_MARKETING);
