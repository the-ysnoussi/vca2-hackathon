// The role page (how the job changed) and the evaluation, until the engine serves them.
// Marketing is written in full (the demo role). Other roles reuse the same work situations, which are about
// working with AI in general, with their own job title.
import type { Gender, Role } from './content';

/* ---------- painted objects for each role skill (order = role.skills) ---------- */
const MKT_SKILL_ART = ['step-mkt-brief-ia', 'step-mkt-variantes', 'step-mkt-mesure', 'step-mkt-voix'];
export const skillArt = (role: Role, i: number) =>
  role.id === 'marketing' ? `/skills/${MKT_SKILL_ART[i]}.webp` : `/skills/tier-${Math.min(i, 3)}.webp`;

export const JOB: Record<string, Record<Gender, string>> = {
  marketing: { F: 'Chargée de marketing', H: 'Chargé de marketing' },
  dev: { F: 'Développeuse', H: 'Développeur' },
  conseil: { F: 'Consultante', H: 'Consultant' },
  commercial: { F: 'Commerciale', H: 'Commercial' },
  ops: { F: 'Cheffe de projet', H: 'Chef de projet' },
};

/* ---------- the role page: the job today ---------- */
/** One activity of the week. Hours per day, Monday → Friday, in 2023 and in 2026 (8 h a day, 40 h a week). */
export type Activity = {
  id: string; label: string; short: string; art: string;
  /** calendar block colours: the side bar and the fill */
  bar: string; fill: string;
  before: number[]; now: number[];
};
export type Shift = { when: string; title: string; text: string; art: string };

export const DAYS = ['Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.'];
export const HOURS = [9, 10, 11, 12, 14, 15, 16, 17];

export const MARKET = {
  lede: 'Ce métier a plus changé en deux ans qu’en dix. Voici ce qu’il est devenu.',
  timeSource: 'Estimation Halden & Rocher, veille métier 2026, sur une semaine type de 40 heures.',
  caption: {
    before: 'En 2023, plus d’un tiers de ta semaine passait à écrire.',
    now: 'En 2026, l’IA écrit. Toi, tu briefes, tu vérifies, tu décides.',
  },
  // stacking order in each day, top → bottom
  week: [
    { id: 'rep', label: 'Tâches répétitives', short: 'Répétitif', art: '/skills/step-mkt-pipeline.webp',
      bar: '#b4afa4', fill: '#efece6', before: [3, 1, 2, 1, 1], now: [1, 0, 1, 0, 0] },
    { id: 'red', label: 'Rédiger les contenus', short: 'Rédaction', art: '/icons/kind-prompt.webp',
      bar: '#8f959e', fill: '#e6e8eb', before: [3, 4, 3, 2, 2], now: [1, 2, 1, 1, 1] },
    { id: 'bri', label: 'Briefer et piloter l’IA', short: 'Brief IA', art: '/skills/step-mkt-brief-ia.webp',
      bar: '#9a6b17', fill: '#f2e2bd', before: [0, 1, 0, 1, 0], now: [2, 2, 2, 1, 1] },
    { id: 'ver', label: 'Vérifier ce que l’IA produit', short: 'Vérification', art: '/skills/step-mkt-verifier.webp',
      bar: '#c4964a', fill: '#f8eedb', before: [0, 0, 1, 1, 0], now: [1, 1, 2, 1, 1] },
    { id: 'ana', label: 'Analyser les résultats', short: 'Analyse', art: '/skills/step-mkt-mesure.webp',
      bar: '#2d3442', fill: '#dfe3ea', before: [1, 1, 1, 2, 1], now: [1, 1, 1, 3, 2] },
    { id: 'str', label: 'Stratégie et clients', short: 'Stratégie', art: '/skills/step-mkt-persona.webp',
      bar: '#4f6b58', fill: '#e2ebe3', before: [1, 1, 1, 1, 4], now: [2, 2, 1, 2, 3] },
  ] as Activity[],
  shifts: [
    { when: '2024', title: 'L’IA écrit le premier jet', art: '/skills/step-mkt-verifier.webp',
      text: 'La valeur passe dans le brief et la relecture : les chiffres, le ton, la promesse.' },
    { when: '2025', title: 'Tes clients demandent d’abord à un assistant', art: '/skills/step-mkt-geo.webp',
      text: 'Être cité par un moteur de réponse compte autant qu’être bien classé.' },
    { when: '2026', title: 'La donnée client se protège', art: '/skills/step-mkt-donnees.webp',
      text: 'Avec l’AI Act, ce que tu colles dans un assistant engage le cabinet. Anonymiser devient un réflexe.' },
  ] as Shift[],
};

/** Level required on the job description, from the 2026 target (0..100). */
export const LEVELS = ['Notions', 'Opérationnel', 'Confirmé', 'Expert'];
export const levelOf = (target: number) => (target >= 88 ? 4 : target >= 75 ? 3 : target >= 60 ? 2 : 1);

/* ---------- the evaluation ---------- */
/** skill: index in role.skills that the question measures; null = calibration (no score). */
export type Item =
  | { kind: 'choice'; skill: number | null; title: string; hint: string; options: string[]; correct?: number }
  | { kind: 'multi'; skill: null; title: string; hint: string; options: string[] }
  | { kind: 'flag'; skill: number; title: string; hint: string; doc: { channel: string; sentences: string[] }; correct: number[] }
  | { kind: 'compare'; skill: number; title: string; hint: string; options: { label: string; text: string }[]; correct: number };

export function itemsFor(role: Role, gender: Gender): Item[] {
  const job = (JOB[role.id]?.[gender] ?? 'ton métier').toLowerCase();
  const mkt = role.id === 'marketing';
  return [
    { kind: 'choice', skill: null, title: mkt ? 'Depuis combien de temps fais-tu du marketing ?' : `Depuis combien de temps es-tu ${job} ?`,
      hint: 'Pour régler le niveau des questions suivantes.', options: ['Moins d’un an', '1 à 3 ans', '3 à 7 ans', 'Plus de 7 ans'] },
    { kind: 'multi', skill: null, title: 'Avec quels outils travailles-tu chaque semaine ?', hint: 'Plusieurs réponses possibles.',
      options: mkt
        ? ['Un assistant IA (ChatGPT, Claude, Mistral…)', 'LinkedIn et ses publicités', 'Un CRM (HubSpot, Salesforce…)', 'Un outil de mesure (Google Analytics…)', 'Canva ou Figma']
        : ['Un assistant IA (ChatGPT, Claude, Mistral…)', 'Notion ou Confluence', 'Un CRM (HubSpot, Salesforce…)', 'Excel ou Google Sheets', 'Un outil de gestion de projet'] },
    { kind: 'flag', skill: mkt ? 1 : 1, title: 'L’assistant a rédigé ce post de lancement. Quelles phrases ne publierais-tu pas telles quelles ?',
      hint: 'Clique sur chaque phrase à corriger. Aucune, une ou plusieurs.',
      doc: { channel: 'Brouillon LinkedIn · rédigé par l’assistant',
        sentences: [
          'Halden & Rocher lance « Transformation IA », son offre pour les ETI qui veulent passer de l’essai à l’usage.',
          '87 % des ETI qui l’ont adoptée ont doublé leur croissance en six mois.',
          'Notre méthode : trois ateliers, un pilote en production, et vos équipes formées.',
          'Résultat garanti ou remboursé.',
          'Parlons de votre projet : le lien est en commentaire.',
        ] },
      correct: [1, 3] },
    { kind: 'compare', skill: 0, title: 'Pour l’étude trimestrielle, quel brief donnerais-tu à l’assistant ?',
      hint: 'Choisis celui qui donnera le premier jet le plus utilisable.',
      options: [
        { label: 'Brief A', text: 'Écris un article sur l’IA dans les ETI. Fais quelque chose de percutant, avec des chiffres.' },
        { label: 'Brief B', text: 'Écris l’introduction (150 mots) de notre étude sur l’IA dans les ETI industrielles du Nord. Lecteurs : des directeurs généraux. Ton sobre. Appuie-toi sur les trois chiffres joints et n’en invente aucun.' },
      ], correct: 1 },
    { kind: 'choice', skill: 2, title: 'Objectif de la campagne : obtenir des rendez-vous avec des dirigeants d’ETI. Quel indicateur suis-tu en premier ?',
      hint: 'Un seul choix.',
      options: ['Les impressions du post', 'Le taux de clic', 'Les rendez-vous obtenus pour 100 visites de la page de l’offre', 'Les abonnés gagnés sur la page'],
      correct: 2 },
    { kind: 'compare', skill: 3, title: 'Laquelle de ces phrases sonne comme Halden & Rocher ?',
      hint: 'La voix du cabinet : sobre, précise, au service du client.',
      options: [
        { label: 'Version A', text: 'L’IA va TOUT changer pour votre ETI. Ne ratez pas le train !' },
        { label: 'Version B', text: 'Trois ateliers pour décider où l’IA vous fait gagner du temps, et où elle ne doit pas entrer.' },
        { label: 'Version C', text: 'Notre offre IA disruptive révolutionne la croissance des ETI.' },
      ], correct: 1 },
  ];
}

/** Where each skill starts, from the experience answer (calibration), with a small per-skill offset. 0..100 */
const OFFSET = [0, -6, -4, 6];
export const baseline = (experience: number | null, skill: number) => [22, 30, 38, 46][experience ?? 1] + (OFFSET[skill] ?? 0);
/** What a right answer is worth, per measured skill question (order of the items with a skill). */
export const WEIGHT: Record<number, number> = { 0: 28, 1: 24, 2: 20, 3: 32 };
/** Tools used every week nudge a skill: option index → [skill, points]. */
export const TOOL_BONUS: [number, number][] = [[1, 8], [0, 4], [2, 6], [2, 8], [3, 6]];
