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
export type TimeRow = { label: string; art: string; before: number; now: number };
export type Shift = { title: string; text: string; art: string };

export const MARKET = {
  lede: 'Ce métier a plus changé en deux ans qu’en dix. Voici ce qu’il est devenu.',
  timeSource: 'Estimation Halden & Rocher, veille métier 2026, sur une semaine type.',
  time: [
    { label: 'Rédiger les contenus', art: '/icons/kind-prompt.webp', before: 35, now: 15 },
    { label: 'Briefer et piloter l’IA', art: '/skills/step-mkt-brief-ia.webp', before: 5, now: 20 },
    { label: 'Vérifier ce que l’IA produit', art: '/skills/step-mkt-verifier.webp', before: 5, now: 15 },
    { label: 'Analyser les résultats', art: '/skills/step-mkt-mesure.webp', before: 15, now: 20 },
    { label: 'Stratégie et clients', art: '/skills/step-mkt-persona.webp', before: 20, now: 25 },
    { label: 'Tâches répétitives', art: '/skills/step-mkt-pipeline.webp', before: 20, now: 5 },
  ] as TimeRow[],
  shifts: [
    { title: 'L’IA écrit le premier jet', art: '/skills/step-mkt-verifier.webp',
      text: 'La valeur est passée dans le brief et dans la relecture : les chiffres, le ton, la promesse.' },
    { title: 'Tes clients demandent d’abord à un assistant', art: '/skills/step-mkt-geo.webp',
      text: 'Une partie des recherches passe par des moteurs de réponse. Être cité compte autant qu’être bien classé.' },
    { title: 'La donnée client se protège', art: '/skills/step-mkt-donnees.webp',
      text: 'Depuis l’AI Act, ce que tu colles dans un assistant engage le cabinet. Anonymiser devient un réflexe.' },
  ] as Shift[],
};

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
