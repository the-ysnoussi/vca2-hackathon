// Demo content for the employee flow (Halden & Rocher Conseil, fictional firm).
// Placeholder until Lane B's engine lands: these shapes mirror what the screens need,
// so swapping to `@/lib/engine` is one import per screen.

export type Gender = 'F' | 'H';

/** A demo access code. `userId` is the engine's account the code opens (lib/auth DEMO_PROFILE_IDS). */
export type Person = { code: string; name: string; gender: Gender | null; hr: boolean; userId: string; roleId?: string };

/**
 * The demo employee of each job that has one (Lane B). The job card picked in the deck decides the account the space opens:
 * the code's own account when it is the same job, else that job's demo employee, so the course always matches the job.
 */
export const DEMO_ACCOUNT_BY_ROLE: Record<string, string> = { marketing: 'user-nora', dev: 'user-laure' };

export function accountFor(person: Person, roleId: string | undefined): string {
  if (!roleId || person.roleId === roleId) return person.userId;
  return DEMO_ACCOUNT_BY_ROLE[roleId] ?? person.userId;
}

export type Role = {
  id: string;
  color: string;
  tint: string;
  name: Record<Gender, string>;
  image: Record<Gender, string>;
  goals: string[];
  skills: string[];
};

/** French typography: thin no-break space before ? ! : ; » % and after «. */
export function fr(s: string): string {
  return s.replace(/ ([?!:;»%])/g, ' $1').replace(/« /g, '« ');
}

export const PEOPLE: Record<string, Person> = {
  'F-2048': { code: 'F-2048', name: 'Nora Nguyen', gender: 'F', hr: false, userId: 'user-nora', roleId: 'marketing' },
  'F-4096': { code: 'F-4096', name: 'Laure Brunet', gender: 'F', hr: false, userId: 'user-laure', roleId: 'dev' },
  'H-3117': { code: 'H-3117', name: 'Clément Brunet', gender: 'H', hr: false, userId: 'user-clement', roleId: 'marketing' },
  'RH-1000': { code: 'RH-1000', name: 'Clara Perret', gender: null, hr: true, userId: 'user-clara' },
  'FO-1000': { code: 'FO-1000', name: 'Malik Benali', gender: null, hr: false, userId: 'user-malik' },
  'AD-1000': { code: 'AD-1000', name: 'Équipe plateforme', gender: null, hr: false, userId: 'user-admin' },
};

export const DEMO_CODES = ['F-2048', 'F-4096', 'H-3117', 'RH-1000'];
/** Backstage codes for the jury tour: supplier console and admin. */
export const BACKSTAGE_CODES = ['FO-1000', 'AD-1000'];

/** "f 2048", "F2048", "f-2048" → "F-2048"; anything else → null. */
export function normalizeCode(raw: string): string | null {
  const m = raw.toUpperCase().replace(/\s/g, '').match(/^(RH|FO|AD|F|H)-?(\d{4})$/);
  return m ? `${m[1]}-${m[2]}` : null;
}

export const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

export const LEVELS: Record<Gender, string[]> = {
  F: ['Débutante', 'Initiée', 'Confirmée', 'Experte', 'Référence'],
  H: ['Débutant', 'Initié', 'Confirmé', 'Expert', 'Référence'],
};

export const ROLES: Role[] = [
  {
    id: 'marketing', color: '#D79A1E', tint: '#FBF0D6',
    name: { F: 'La Marketeuse', H: 'Le Marketeur' },
    image: { F: '/cards/marketing-f.webp', H: '/cards/marketing-h.webp' },
    goals: [
      'Faire connaître l’offre « Transformation IA » auprès des ETI',
      'Doubler les leads entrants venus de LinkedIn d’ici juin',
      'Publier une étude de référence chaque trimestre',
    ],
    skills: ['Brief & stratégie', 'Contenu avec l’IA', 'Mesure & data', 'Jugement de marque'],
  },
  {
    id: 'dev', color: '#8A63A6', tint: '#EEE6F5',
    name: { F: 'La Développeuse', H: 'Le Développeur' },
    image: { F: '/cards/dev-f.webp', H: '/cards/dev-h.webp' },
    goals: [
      'Livrer l’outil interne de diagnostic IA d’ici mars',
      'Mettre en place les revues de code assistées par l’IA',
      'Aucune donnée client envoyée hors de l’infrastructure du cabinet',
    ],
    skills: ['Architecture', 'Code avec l’IA', 'Sécurité & données', 'Revue de code'],
  },
  {
    id: 'conseil', color: '#4F9A6E', tint: '#E3F1E8',
    name: { F: 'La Consultante', H: 'Le Consultant' },
    image: { F: '/cards/conseil-f.webp', H: '/cards/conseil-h.webp' },
    goals: [
      'Vendre 12 missions « Transformation IA » cette année',
      'Livrer chaque diagnostic en 3 semaines au lieu de 6',
      'Garder 9 clients sur 10 satisfaits',
    ],
    skills: ['Diagnostic', 'Analyse avec l’IA', 'Recommandation', 'Relation client'],
  },
  {
    id: 'commercial', color: '#4A8DB3', tint: '#E3EFF6',
    name: { F: 'La Commerciale', H: 'Le Commercial' },
    image: { F: '/cards/commercial-f.webp', H: '/cards/commercial-h.webp' },
    goals: [
      'Signer 20 nouvelles ETI dans les Hauts-de-France',
      'Répondre à chaque appel d’offres en 48 heures',
      'Faire passer le taux de conversion de 18 à 25 %',
    ],
    skills: ['Prospection', 'Propositions avec l’IA', 'Négociation', 'Suivi CRM'],
  },
  {
    id: 'ops', color: '#4A8DB3', tint: '#E3EFF6',
    name: { F: 'La Cheffe de projet', H: 'Le Chef de projet' },
    image: { F: '/cards/ops-f.webp', H: '/cards/ops-h.webp' },
    goals: [
      'Tenir les délais sur 95 % des missions',
      'Automatiser les comptes rendus de réunion',
      'Réduire de moitié le temps de staffing',
    ],
    skills: ['Planification', 'Automatisation', 'Pilotage budget', 'Coordination'],
  },
];

export const roleById = (id: string | undefined) => ROLES.find((r) => r.id === id) ?? null;

/* ---------- the bilan (skill check) ---------- */
export type Question =
  | { kind: 'choice' | 'multi'; eyebrow: string; title: string; hint: string; options: string[] }
  | { kind: 'scale'; eyebrow: string; title: string; hint: string }
  | {
      kind: 'situation'; eyebrow: string; title: string; hint: string;
      doc: { from: string; channel: string; text: string };
      options: string[]; correct: number; good: [string, string]; bad: [string, string];
    }
  | {
      kind: 'brief'; eyebrow: string; title: string; hint: string;
      options: [string, string][]; correct: number; good: [string, string]; bad: [string, string];
    };

export function questionsFor(role: Role): Question[] {
  const job = role.id === 'marketing' ? 'du marketing' : 'ce métier';
  return [
    { kind: 'choice', eyebrow: 'Ton profil', title: `Depuis combien de temps tu fais ${job} ?`,
      hint: 'Ça nous aide à régler le niveau de départ.', options: ['Moins d’un an', '1 à 3 ans', '3 à 7 ans', 'Plus de 7 ans'] },
    { kind: 'multi', eyebrow: 'Ton profil', title: 'Avec quoi tu travailles chaque semaine ?', hint: 'Plusieurs choix possibles.',
      options: ['Un assistant IA (ChatGPT, Claude, Mistral…)', 'LinkedIn et ses publicités', 'Un CRM (HubSpot, Salesforce…)', 'Un outil de mesure (Google Analytics…)', 'Canva ou Figma'] },
    { kind: 'scale', eyebrow: 'Ton ressenti', title: '« Je sais écrire un brief que l’IA comprend du premier coup. »',
      hint: 'Réponds d’instinct, il n’y a pas de mauvaise réponse.' },
    { kind: 'situation', eyebrow: 'Situation réelle', title: 'L’IA a préparé ce post pour lancer l’offre. Tu fais quoi ?', hint: '',
      doc: { from: 'Halden & Rocher Conseil', channel: 'Brouillon · LinkedIn',
        text: 'Halden & Rocher lance « Transformation IA », son offre pour les ETI. 87 % des ETI qui l’ont adoptée ont doublé leur croissance en 6 mois. Parlons de la vôtre : le lien est en commentaire.' },
      options: ['Je publie tel quel', 'Je corrige avant de publier', 'Je jette et je recommence'], correct: 1,
      good: ['Bien vu.', 'Le « 87 % » n’a aucune source, et l’offre vient d’être lancée : ce chiffre est impossible. Une promesse de résultat engage aussi le cabinet.'],
      bad: ['À revoir.', 'Le « 87 % » est inventé : l’offre vient d’être lancée. Le reste du post est utilisable, il suffisait de corriger la promesse.'] },
    { kind: 'brief', eyebrow: 'Situation réelle', title: 'Quel brief donnes-tu à l’IA pour l’étude du trimestre ?',
      hint: 'Choisis celui qui donnera le meilleur premier jet.',
      options: [
        ['Brief A', 'Écris un article sur l’IA dans les ETI.'],
        ['Brief B', 'Écris l’introduction (150 mots) de notre étude sur l’IA dans les ETI industrielles du Nord. Lecteurs : des DG. Ton sobre. Appuie-toi sur les 3 chiffres joints, n’en invente aucun.'],
      ], correct: 1,
      good: ['Exactement.', 'Le brief B donne la cible, la longueur, le ton et les sources. L’IA n’a plus à deviner, et toi tu n’as plus à tout réécrire.'],
      bad: ['Presque.', 'Le brief A laisse l’IA tout deviner : la cible, le ton, les chiffres. Le B donne un premier jet utilisable du premier coup.'] },
  ];
}

/* ---------- the result (until the engine scores it) ---------- */
export const RESULT = {
  level: 2, // 1-based
  scores: [ // per role skill, in order: you today, what the role needs in 2026
    { you: 55, target: 80 }, { you: 40, target: 85 }, { you: 30, target: 70 }, { you: 72, target: 90 },
  ],
  strength: 3,
  focus: 0,
  pips: [2, 1, 1, 3], // out of 5, shown on the training menu
};

/* ---------- the training path ---------- */
export type ModuleState = 'done' | 'now' | 'lock';
export type PathModule = { type: 'Tuto' | 'Cas réel' | 'Démo'; title: string; minutes: number; state: ModuleState; pitch?: string };

export const MODULES: PathModule[] = [
  { type: 'Tuto', title: 'Le brief que l’IA comprend', minutes: 6, state: 'done' },
  { type: 'Cas réel', title: 'Le post de lancement « Transformation IA »', minutes: 12, state: 'now',
    pitch: 'L’IA écrit le post. Toi, tu vérifies les chiffres, le ton et la promesse, puis tu décides.' },
  { type: 'Démo', title: 'Mesurer une campagne LinkedIn en 10 minutes', minutes: 8, state: 'lock' },
  { type: 'Cas réel', title: 'L’étude trimestrielle avec l’IA', minutes: 20, state: 'lock' },
  { type: 'Tuto', title: 'Repérer un chiffre inventé', minutes: 5, state: 'lock' },
  { type: 'Cas réel', title: 'Le brief de la campagne ETI', minutes: 15, state: 'lock' },
];

export const QUESTS = [
  { label: 'Termine 2 modules', done: 1, total: 2 },
  { label: 'Corrige 3 contenus de l’IA', done: 1, total: 3 },
  { label: 'Partage un brief à ton équipe', done: 0, total: 1 },
];

export const NEW_THIS_MONTH = {
  title: 'Étiqueter un contenu fait avec l’IA',
  text: 'Depuis août 2026, l’AI Act impose de signaler certains contenus générés. Ton métier a changé : ta carte gagne une compétence.',
};
