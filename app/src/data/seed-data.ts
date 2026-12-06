/**
 * The demo world: one fictional consulting firm, its people, and the content of five fields.
 * Single source of truth for the mock store, the mock JSON (scripts/seed.ts --json) and the Postgres seed.
 * Relative dates ("3 days ago") are computed from `now` when the data is built, so the demo always looks fresh.
 * All user-facing text is French. Only well-known real tools are named, and only stable top-level URLs are used.
 */
import type {
  Company,
  CompanyRole,
  FeedItem,
  FeedKind,
  Field,
  Lesson,
  LessonKind,
  Progress,
  RoadmapStep,
  SurveyAnswers,
  SurveyResponse,
  TutorMessage,
  User,
} from "../lib/types";

export interface SeedData {
  companies: Company[];
  fields: Field[];
  roles: CompanyRole[];
  users: User[];
  surveys: SurveyResponse[];
  feed: FeedItem[];
  steps: RoadmapStep[];
  lessons: Lesson[];
  progress: Progress[];
  tutorMessages: TutorMessage[];
}

export const COMPANY_ID = "co-halden-rocher";
export const DEMO_USER_ID = "user-nora";

const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;

function ago(now: Date, days: number, hours = 0): string {
  return new Date(now.getTime() - days * DAY_MS - hours * HOUR_MS).toISOString();
}

// ---------------------------------------------------------------------------
// Company, fields, roles
// ---------------------------------------------------------------------------

const company: Company = {
  id: COMPANY_ID,
  name: "Halden & Rocher Conseil",
  sector: "Conseil en stratégie et management",
  objectives: [
    "Gagner plus de clients ETI : 32 nouveaux clients en 2027, contre 22 en 2026",
    "Lancer l'offre Transformation IA : 5 missions signées au 30 juin 2027",
    "Passer de dix à cinq jours entre un brief client et une première proposition",
    "Tenir le même niveau d'exigence éditoriale sur tout ce que le cabinet publie",
  ],
  stack: ["HubSpot", "Notion", "Figma", "Google Workspace", "Slack", "Miro", "Looker Studio"],
  workflows: [
    {
      id: "wf-content",
      name: "Publication d'un contenu (post LinkedIn, article, newsletter)",
      description:
        "Chaque mois, le calendrier éditorial lance six étapes : choix du sujet avec un associé, recherche et données, rédaction, relecture par un associé, programmation et publication, puis mesure à 30 jours. Rien ne sort sans la validation d'un associé consignée dans Notion. Huit jours sont prévus entre le sujet validé et la publication, treize sont constatés.",
    },
    {
      id: "wf-events",
      name: "Événements et webinaires",
      description:
        "Un événement (webinaire, petit-déjeuner client, matinée ETI) suit huit étapes : cadrage avec l'associé sponsor, plan et budget, contenu et intervenants, invitations, relances avec les business developers, jour J, suivi à J+1 et J+2, bilan chiffré.",
    },
    {
      id: "wf-leads",
      name: "Passage des leads au Développement commercial",
      description:
        "Un contact généré par le marketing est scoré dans HubSpot, devient MQL à 60 points, puis est transmis à un business developer qui le qualifie en SQL. Le statut et le motif reviennent dans HubSpot, et un point pipeline a lieu chaque lundi à 16 h.",
    },
    {
      id: "wf-mission",
      name: "Mission de conseil, de la signature à la livraison",
      description:
        "Une proposition signée déclenche huit étapes : lancement et staffing, collecte d'information, analyse et construction de solutions, revue interne, rédaction des recommandations, contrôle qualité par le PMO, comité de pilotage, clôture et facturation.",
    },
    {
      id: "wf-sales",
      name: "Du premier contact à la proposition signée",
      description:
        "Les business developers prospectent, qualifient le besoin (3 jours), rédigent la proposition (5 jours), la font valider avec le prix (2 jours), puis un associé négocie et signe. Le CRM est mis à jour à chaque étape. L'objectif est de passer de dix à cinq jours entre le brief et la proposition.",
    },
  ],
  aiProviderLabel: "Claude (clé API du cabinet)",
};

const fields: Field[] = [
  { id: "marketing", name: "Marketing", family: "creatifs" },
  { id: "developpement", name: "Développement", family: "tech" },
  { id: "conseil", name: "Conseil", family: "conseil" },
  { id: "commercial", name: "Commercial", family: "terrain" },
  { id: "operations", name: "Opérations", family: "terrain" },
];

// Role ids are "role-<dataset role id>" (docs/research/data250/roles.json).
const roles: CompanyRole[] = [
  {
    id: "role-marketing_head",
    companyId: COMPANY_ID,
    fieldId: "marketing",
    title: "Responsable marketing",
    family: "creatifs",
    card: { title: "La Directrice de la plume", imageKey: "marketing" },
    workflowIds: ["wf-content", "wf-events", "wf-leads"],
    tools: ["Canva", "Semrush"],
  },
  {
    id: "role-marketing",
    companyId: COMPANY_ID,
    fieldId: "marketing",
    title: "Chargé·e de marketing",
    family: "creatifs",
    card: { title: "La Marketeuse", imageKey: "marketing" },
    workflowIds: ["wf-content", "wf-events", "wf-leads"],
    tools: ["Canva", "Semrush"],
  },
  {
    id: "role-marketing_intern",
    companyId: COMPANY_ID,
    fieldId: "marketing",
    title: "Alternant·e marketing",
    family: "creatifs",
    card: { title: "L'Apprenti·e de la plume", imageKey: "marketing" },
    workflowIds: ["wf-content", "wf-leads"],
    tools: ["Canva"],
  },
  {
    id: "role-consultant",
    companyId: COMPANY_ID,
    fieldId: "conseil",
    title: "Consultant·e",
    family: "conseil",
    card: { title: "La Consultante", imageKey: "conseil" },
    workflowIds: ["wf-mission"],
    tools: ["PowerPoint", "Excel"],
  },
  {
    id: "role-bd",
    companyId: COMPANY_ID,
    fieldId: "commercial",
    title: "Business developer",
    family: "terrain",
    card: { title: "Le Commercial", imageKey: "commercial" },
    workflowIds: ["wf-sales", "wf-leads", "wf-events"],
    tools: ["LinkedIn Sales Navigator"],
  },
  {
    id: "role-dev",
    companyId: COMPANY_ID,
    fieldId: "developpement",
    title: "Développeur·se",
    family: "tech",
    card: { title: "La Développeuse", imageKey: "dev" },
    workflowIds: [],
    tools: ["GitHub", "VS Code"],
  },
  {
    id: "role-pmo",
    companyId: COMPANY_ID,
    fieldId: "operations",
    title: "Chef·fe de projet / PMO",
    family: "terrain",
    card: { title: "La Cheffe de projet", imageKey: "ops" },
    workflowIds: ["wf-mission"],
    tools: ["Jira", "Excel"],
  },
];

// ---------------------------------------------------------------------------
// Users, surveys (real people of the firm's dataset, docs/research/data250/employees.json)
// ---------------------------------------------------------------------------

interface UserSpec {
  id: string;
  name: string;
  access: User["access"];
  companyId: string | null;
  roleId: string | null;
  /** days since the account was created */
  accountAgeDays: number;
}

const emp = (id: string, name: string, roleId: string, accountAgeDays: number): UserSpec => ({
  id,
  name,
  access: "employee",
  companyId: COMPANY_ID,
  roleId,
  accountAgeDays,
});

const userSpecs: UserSpec[] = [
  { id: "user-admin", name: "Équipe plateforme", access: "admin", companyId: null, roleId: null, accountAgeDays: 200 },
  { id: "user-malik", name: "Malik Benali", access: "supplier", companyId: null, roleId: null, accountAgeDays: 180 },
  { id: "user-clara", name: "Clara Perret", access: "hr", companyId: COMPANY_ID, roleId: null, accountAgeDays: 150 },
  // Marketing & Communication: the eight people of the department
  emp("user-lea", "Léa Marchand", "role-marketing_head", 160),
  emp("user-valentin", "Valentin Faure", "role-marketing", 130),
  emp("user-helene", "Hélène Lambert", "role-marketing", 125),
  emp("user-victor", "Victor Meunier", "role-marketing", 120),
  emp("user-nora", "Nora Nguyen", "role-marketing", 120),
  emp("user-mathis", "Mathis Barbier", "role-marketing", 110),
  emp("user-clement", "Clément Brunet", "role-marketing_intern", 2),
  emp("user-maya", "Maya Rousseau", "role-marketing_intern", 100),
  // Other departments, so HR sees several fields
  emp("user-eva", "Eva Blanc", "role-consultant", 119),
  emp("user-oscar", "Oscar Picard", "role-consultant", 110),
  emp("user-melanie", "Mélanie Picard", "role-consultant", 108),
  emp("user-ilyes", "Ilyes Maillard", "role-bd", 115),
  emp("user-leila", "Leïla Garnier", "role-bd", 100),
  emp("user-lou", "Lou Dupuis", "role-dev", 105),
  emp("user-laure", "Laure Brunet", "role-dev", 110),
  emp("user-julie", "Julie Morel", "role-pmo", 112),
];

/** `firstname.lastname@halden-rocher.example`, no accents. */
function emailFor(name: string, access: User["access"]): string {
  const slug = name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z]+/g, ".");
  return access === "admin" || access === "supplier" ? `${slug}@plateforme.example` : `${slug}@halden-rocher.example`;
}

/** Everyone except Clément (who must still do the onboarding survey in the demo). */
const surveyAnswers: Record<string, { daysAgo: number; answers: SurveyAnswers }> = {
  "user-nora": {
    daysAgo: 28,
    answers: {
      experience: "3to7",
      ai_comfort: 3,
      ai_tools: ["chat_assistant", "writing", "image_gen"],
      time_sinks: ["writing", "reporting"],
      goal: "strategy",
      learning_style: "doing",
      context:
        "Le webinaire de janvier sur l'offre Transformation IA : programme, invitations et relances avec les business developers. Je suis aussi la suppléante de Léa.",
    },
  },
  "user-lea": {
    daysAgo: 30,
    answers: {
      experience: "gt7",
      ai_comfort: 5,
      ai_tools: ["chat_assistant", "writing", "data", "automation"],
      time_sinks: ["reporting", "research"],
      goal: "evolve",
      learning_style: "doing",
      context: "Faire passer de treize à huit jours le délai entre un sujet validé et sa publication, sans réduire la relecture.",
    },
  },
  "user-valentin": {
    daysAgo: 27,
    answers: {
      experience: "3to7",
      ai_comfort: 4,
      ai_tools: ["chat_assistant", "writing", "image_gen"],
      time_sinks: ["writing", "production"],
      goal: "faster",
      learning_style: "doing",
      context: "Le programme « Voix des associés » sur LinkedIn : passer de neuf à douze profils actifs.",
    },
  },
  "user-helene": {
    daysAgo: 26,
    answers: {
      experience: "1to3",
      ai_comfort: 3,
      ai_tools: ["chat_assistant", "writing"],
      time_sinks: ["writing", "reporting"],
      goal: "new_skills",
      learning_style: "reading",
      context: "La newsletter du premier mardi et le scoring des leads dans HubSpot.",
    },
  },
  "user-victor": {
    daysAgo: 26,
    answers: {
      experience: "1to3",
      ai_comfort: 2,
      ai_tools: ["chat_assistant"],
      time_sinks: ["writing", "production"],
      goal: "faster",
      learning_style: "watching",
    },
  },
  "user-mathis": {
    daysAgo: 25,
    answers: {
      experience: "1to3",
      ai_comfort: 3,
      ai_tools: ["chat_assistant", "data"],
      time_sinks: ["reporting", "research"],
      goal: "new_skills",
      learning_style: "doing",
      context: "Le baromètre ETI et le reporting mensuel dans Looker Studio.",
    },
  },
  "user-maya": {
    daysAgo: 24,
    answers: {
      experience: "lt1",
      ai_comfort: 2,
      ai_tools: ["none"],
      time_sinks: ["reporting", "production"],
      goal: "faster",
      learning_style: "watching",
    },
  },
  "user-eva": {
    daysAgo: 29,
    answers: {
      experience: "3to7",
      ai_comfort: 4,
      ai_tools: ["chat_assistant", "data", "writing"],
      time_sinks: ["research", "reporting"],
      goal: "strategy",
      learning_style: "reading",
      context: "Une mission de cadrage de feuille de route data pour un industriel de taille intermédiaire.",
    },
  },
  "user-oscar": {
    daysAgo: 24,
    answers: {
      experience: "1to3",
      ai_comfort: 3,
      ai_tools: ["chat_assistant", "writing"],
      time_sinks: ["production", "meetings"],
      goal: "new_skills",
      learning_style: "doing",
    },
  },
  "user-melanie": {
    daysAgo: 23,
    answers: {
      experience: "3to7",
      ai_comfort: 4,
      ai_tools: ["chat_assistant", "data"],
      time_sinks: ["research", "production"],
      goal: "evolve",
      learning_style: "doing",
    },
  },
  "user-ilyes": {
    daysAgo: 27,
    answers: {
      experience: "1to3",
      ai_comfort: 3,
      ai_tools: ["chat_assistant", "writing"],
      time_sinks: ["writing", "reporting"],
      goal: "strategy",
      learning_style: "reading",
      context: "La refonte de nos propositions commerciales pour les ETI.",
    },
  },
  "user-leila": {
    daysAgo: 22,
    answers: {
      experience: "lt1",
      ai_comfort: 2,
      ai_tools: ["none"],
      time_sinks: ["meetings", "writing"],
      goal: "faster",
      learning_style: "watching",
    },
  },
  "user-lou": {
    daysAgo: 23,
    answers: {
      experience: "3to7",
      ai_comfort: 4,
      ai_tools: ["chat_assistant", "automation", "data"],
      time_sinks: ["production", "research"],
      goal: "new_skills",
      learning_style: "doing",
    },
  },
  "user-laure": {
    daysAgo: 21,
    answers: {
      experience: "3to7",
      ai_comfort: 4,
      ai_tools: ["chat_assistant"],
      time_sinks: ["meetings", "research"],
      goal: "new_skills",
      learning_style: "doing",
      context:
        "Le générateur de propositions et les intégrations HubSpot. Je voudrais y brancher un modèle qui propose la section « Compréhension du besoin » à partir des notes de qualification, et je n'ai jamais confié une tâche entière à un agent.",
    },
  },
  "user-julie": {
    daysAgo: 25,
    answers: {
      experience: "3to7",
      ai_comfort: 3,
      ai_tools: ["chat_assistant", "automation"],
      time_sinks: ["meetings", "reporting"],
      goal: "faster",
      learning_style: "doing",
      context: "Le passage des comptes rendus de comité en actions suivies automatiquement.",
    },
  },
};

// ---------------------------------------------------------------------------
// Roadmap content
// ---------------------------------------------------------------------------

type LessonSpec = [kind: LessonKind, title: string, minutes: number, content: string];

interface StepSpec {
  id: string;
  title: string;
  description: string;
  parents: string[];
  /** days since the step became available; defaults by depth */
  availableDaysAgo?: number;
  lessons: LessonSpec[];
}

const marketingSteps: StepSpec[] = [
  {
    id: "step-mkt-brief-ia",
    title: "Briefer une campagne avec l'IA",
    description:
      "Transformer une idée floue en brief d'une page que l'IA peut exécuter : objectif, cible, contraintes, critères de réussite.",
    parents: [],
    lessons: [
      [
        "demo",
        "Du « il nous faudrait une campagne » au brief en six questions",
        8,
        "Regarde un brief réel du cabinet se construire en direct avec un assistant. Tu verras pourquoi la question « qu'est-ce qu'un bon résultat pour l'associé qui validera ? » change tout. Le brief tient sur une page et finit par trois critères que tu peux vérifier à la fin. Tu peux reprendre la trame telle quelle dans Notion.",
      ],
      [
        "tutorial",
        "Écrire un brief que l'assistant ne peut pas mal comprendre",
        12,
        "Un brief utile nomme la cible par son vrai problème et non par sa catégorie. Il donne un exemple de ce qui est attendu et un exemple de ce qui ne l'est pas. Il fixe aussi les limites : ton, longueur, mentions interdites. Tu t'entraînes sur le lancement de l'offre Transformation IA, avec une correction commentée à la fin.",
      ],
    ],
  },
  {
    id: "step-mkt-voix",
    title: "Garder la voix de la marque avec l'IA",
    description:
      "Donner à l'assistant les règles de style du cabinet pour que ses textes ressemblent à Halden & Rocher, pas à tout le monde.",
    parents: [],
    lessons: [
      [
        "tutorial",
        "Transformer la charte éditoriale en consigne réutilisable",
        10,
        "Une charte éditoriale en PDF ne sert à rien pour un assistant tant qu'elle n'est pas traduite en règles courtes. Tu apprends à en extraire cinq : le ton, le niveau de langue, la longueur des phrases, les mots à bannir, la structure d'un post. Tu en fais une consigne que toute l'équipe peut coller en début de conversation. Un texte « avant et après » te montre l'écart.",
      ],
      [
        "case",
        "Deux versions du même post LinkedIn : laquelle publie-t-on ?",
        7,
        "Un post sur nos retours de terrain, écrit une fois sans consigne et une fois avec. Tu les compares ligne à ligne et tu notes ce qui sonne faux : les superlatifs, les formules toutes faites, la fausse proximité. L'exercice te donne un réflexe de relecteur, utile bien au-delà de l'IA.",
      ],
    ],
  },
  {
    id: "step-mkt-verifier",
    title: "Vérifier ce que l'IA produit",
    description:
      "Repérer les chiffres inventés, les sources approximatives et les affirmations trop lisses avant qu'un texte ne parte chez un client.",
    parents: [],
    lessons: [
      [
        "demo",
        "Cinq vérifications avant de publier un texte rédigé par l'IA",
        9,
        "Chiffres, noms propres, dates, citations, causalité : cinq endroits où l'assistant se trompe avec aplomb. On passe un article de blog au crible et on trouve trois erreurs en moins de dix minutes. Tu repars avec une grille de relecture à imprimer ou à coller dans Notion.",
      ],
      [
        "case",
        "Le chiffre qui n'existait pas",
        6,
        "Un livre blanc partait avec une statistique parfaitement plausible, mais sans source. Tu remontes la piste, tu découvres comment l'erreur est entrée dans le texte et à quel moment de la chaîne de relecture elle aurait dû être arrêtée. Conclusion : la relecture ne vérifie pas le style, elle vérifie les faits.",
      ],
    ],
  },
  {
    id: "step-mkt-variantes",
    title: "Décliner un message par canal et par cible",
    description:
      "Partir d'un message validé et l'adapter à LinkedIn, à la newsletter et au mail commercial sans perdre l'idée de départ.",
    parents: ["step-mkt-brief-ia", "step-mkt-voix"],
    lessons: [
      [
        "tutorial",
        "Un message, trois canaux : la matrice de déclinaison",
        11,
        "Tu construis une matrice simple : une colonne par canal, une ligne par cible, et pour chaque case ce qui change (accroche, longueur, appel à l'action). L'assistant remplit les cases, toi tu gardes la main sur l'idée centrale. Le tout se prépare en vingt minutes pour une campagne complète.",
      ],
      [
        "demo",
        "Du communiqué à quatre formats en quinze minutes",
        8,
        "Un communiqué sur une nouvelle étude du cabinet devient un post, une newsletter, un mail aux ETI et un script de vidéo courte. Tu regardes surtout ce qu'on corrige à la main à chaque fois, et pourquoi.",
      ],
    ],
  },
  {
    id: "step-mkt-veille",
    title: "Faire sa veille avec l'IA, sans se noyer",
    description:
      "Trier, résumer et recouper des dizaines de sources chaque semaine, tout en gardant un regard critique sur ce qu'on retient.",
    parents: ["step-mkt-verifier"],
    lessons: [
      [
        "tutorial",
        "Une veille hebdomadaire en 30 minutes, sources comprises",
        12,
        "Tu définis cinq sources de confiance et trois questions que ta veille doit éclairer. L'assistant résume, tu tranches : ce qui change vraiment ton plan de la semaine, ce qui est du bruit. Tu publies le résultat dans le canal #veille avec les liens d'origine, toujours.",
      ],
    ],
  },
  {
    id: "step-mkt-donnees",
    title: "Protéger les données clients dans ses prompts",
    description:
      "Savoir ce qu'on peut coller dans un assistant, ce qu'on doit anonymiser, et ce qui ne sort jamais du cabinet.",
    parents: ["step-mkt-verifier"],
    lessons: [
      [
        "tutorial",
        "Anonymiser un brief client en trois gestes",
        9,
        "Remplacer les noms, arrondir les chiffres sensibles, retirer ce qui permettrait de reconnaître la mission : trois gestes qui prennent deux minutes. Tu t'exerces sur un vrai brief et tu apprends à repérer les détails qui trahissent un client sans qu'on y pense.",
      ],
      [
        "case",
        "Ce qu'un associé t'a demandé de ne jamais faire",
        6,
        "Un cas anonymisé : un extrait de contrat collé dans un assistant grand public. Tu analyses ce qui pose problème (confidentialité, RGPD, engagement contractuel) et la règle simple que le cabinet en a tirée. Le même assistant, branché sur la clé du cabinet, change la donne.",
      ],
    ],
  },
  {
    id: "step-mkt-visuels",
    title: "Produire des visuels dans la charte",
    description:
      "Utiliser l'IA pour déployer des visuels sur une base de gabarits Figma, sans casser l'identité du cabinet.",
    parents: ["step-mkt-variantes"],
    lessons: [
      [
        "tutorial",
        "Un gabarit Figma qui encaisse dix déclinaisons",
        12,
        "Tu apprends à structurer un gabarit avec des composants et des variables, pour que l'IA ne touche que ce qui doit changer : le texte, l'image, la couleur d'accent. La marque reste intacte, la production accélère.",
      ],
      [
        "case",
        "Ce qu'on refuse de publier, même s'il est joli",
        6,
        "Quatre visuels générés, un seul passe la revue. Tu justifies chaque refus avec un critère : cohérence avec la charte, lisibilité, droits d'usage, honnêteté de la représentation. C'est le test que les associés appliquent.",
      ],
    ],
  },
  {
    id: "step-mkt-persona",
    title: "Personas et études qualitatives assistés",
    description:
      "Utiliser l'IA pour explorer des verbatims et des interviews clients, sans la prendre pour un vrai client.",
    parents: ["step-mkt-veille"],
    lessons: [
      [
        "tutorial",
        "Faire parler dix interviews sans les déformer",
        11,
        "Tu apprends à faire extraire des thèmes d'un lot d'entretiens, avec citations exactes à l'appui. Règle d'or : on demande toujours la phrase d'origine, jamais seulement le résumé. Tu vérifies deux citations au hasard avant de partager quoi que ce soit.",
      ],
    ],
  },
  {
    id: "step-mkt-calendrier",
    title: "Calendrier éditorial semi-automatisé",
    description:
      "Planifier trois mois de contenus dans Notion, produire les premiers jets avec l'IA et garder les validations humaines au bon endroit.",
    parents: ["step-mkt-variantes", "step-mkt-veille"],
    lessons: [
      [
        "tutorial",
        "Construire une base Notion qui alimente tes brouillons",
        14,
        "Tu montes une base avec un statut, un propriétaire, un angle et une date de validation. Chaque ligne se transforme en brief pour l'assistant, et chaque brouillon revient à l'état « à relire ». Les points de contrôle humains sont visibles dans la vue calendrier.",
      ],
      [
        "demo",
        "Une semaine de contenus préparée un vendredi après-midi",
        8,
        "Tu suis la préparation de la semaine suivante : sélection des sujets dans la veille, briefs, premiers jets, puis la file de relecture. Le temps gagné est réel, mais le goût et le tri restent des gestes humains, et on voit lesquels.",
      ],
    ],
  },
  {
    id: "step-mkt-prompts",
    title: "Une bibliothèque de prompts d'équipe",
    description:
      "Capitaliser les consignes qui marchent, les versionner et les partager pour que chacun parte du meilleur niveau de l'équipe.",
    parents: ["step-mkt-variantes", "step-mkt-donnees"],
    lessons: [
      [
        "tutorial",
        "Ranger ses prompts comme on range ses modèles de documents",
        10,
        "Un prompt utile a un nom, un objectif, des variables entre crochets, un exemple de sortie attendue et une date de dernière révision. Tu les stockes dans Notion, avec un responsable par prompt. Un prompt sans propriétaire finit toujours par se périmer.",
      ],
      [
        "case",
        "Le prompt qui marchait chez une collègue et pas chez les autres",
        7,
        "Un même prompt donne des résultats très différents selon qui le colle. Tu cherches pourquoi : contexte oublié, variable mal remplie, version ancienne. Tu en tires une règle de rédaction simple pour que les prompts de l'équipe soient robustes.",
      ],
    ],
  },
  {
    id: "step-mkt-geo",
    title: "Être cité par les moteurs de réponse",
    description:
      "Nouveau ce mois-ci : les clients posent leurs questions à des assistants avant de chercher sur le web. Comment ajuster nos contenus pour y être cités.",
    parents: ["step-mkt-veille", "step-mkt-variantes"],
    availableDaysAgo: 3,
    lessons: [
      [
        "tutorial",
        "Écrire une page qu'un assistant peut citer",
        12,
        "Un assistant cite plus volontiers une page qui répond clairement à une question précise, avec des définitions nettes, des chiffres sourcés et un auteur identifiable. Tu réécris une page de notre site selon cette logique et tu compares les deux versions. Aucune astuce magique : c'est de la clarté éditoriale.",
      ],
      [
        "case",
        "Poser vingt questions d'ETI aux assistants : qui est cité ?",
        9,
        "Un test simple : tu poses vingt questions que se posent nos cibles et tu notes qui apparaît dans les réponses. Tu constates que les résultats varient d'un jour à l'autre, ce qui impose de mesurer sur la durée et non sur un essai unique.",
      ],
    ],
  },
  {
    id: "step-mkt-pipeline",
    title: "Pipelines de contenu : de la veille au post",
    description:
      "Enchaîner veille, brief, premier jet et relecture dans une chaîne fiable, où chaque étape est vérifiée et traçable.",
    parents: ["step-mkt-calendrier", "step-mkt-prompts"],
    lessons: [
      [
        "tutorial",
        "Assembler une chaîne en quatre étapes avec des points d'arrêt humains",
        15,
        "Tu dessines la chaîne : sélection, brief, brouillon, relecture. À chaque étape tu décides ce qui est automatique et ce qui demande un oui humain. Tu règles aussi ce qui se passe quand une étape échoue : la chaîne s'arrête et prévient, elle ne publie jamais en douce.",
      ],
      [
        "demo",
        "Une chaîne en marche, avec ses ratés",
        7,
        "On observe une chaîne réelle sur une semaine, y compris deux erreurs qui auraient pu partir en ligne. Tu identifies quelle étape les a attrapées, et ce qu'il faut ajouter pour que ça ne dépende plus de la chance.",
      ],
    ],
  },
  {
    id: "step-mkt-agents",
    title: "Déléguer à un agent sans perdre la main",
    description:
      "Confier à un agent IA une tâche de campagne de plusieurs étapes, en définissant précisément ce qu'il peut faire seul et ce qu'il doit te demander.",
    parents: ["step-mkt-visuels", "step-mkt-prompts"],
    lessons: [
      [
        "tutorial",
        "Écrire le périmètre d'un agent : permis, interdit, à demander",
        12,
        "Pour chaque action possible, tu choisis : il peut le faire seul, il doit demander, ou c'est interdit. Envoyer un mail à un client est toujours dans la deuxième ou la troisième catégorie. Tu écris ce périmètre en clair, une seule page.",
      ],
    ],
  },
  {
    id: "step-mkt-mesure",
    title: "Mesurer l'impact d'une campagne",
    description:
      "Relier une campagne aux résultats qui comptent pour le cabinet : rendez-vous obtenus, opportunités ouvertes, et pas seulement des clics.",
    parents: ["step-mkt-persona", "step-mkt-calendrier"],
    lessons: [
      [
        "tutorial",
        "Du clic au rendez-vous : les trois mesures qui comptent",
        11,
        "Tu définis ce qu'est un résultat pour le cabinet : un rendez-vous qualifié, une opportunité dans HubSpot, une proposition envoyée. Tu relies chaque campagne à ces trois mesures dans Looker Studio, et tu laisses l'IA expliquer les écarts, pas inventer les causes.",
      ],
      [
        "case",
        "Une campagne qui avait l'air parfaite",
        7,
        "Beaucoup de clics, peu de rendez-vous. Tu cherches pourquoi, avec l'IA comme assistant d'enquête. La conclusion tient en une phrase que tu pourras répéter : un indicateur sans décision associée est de la décoration.",
      ],
    ],
  },
  {
    id: "step-mkt-gouvernance",
    title: "Gouvernance de l'IA avec les clients",
    description:
      "Expliquer à un client comment le cabinet utilise l'IA : où, avec quelles garanties, sous quelle responsabilité humaine.",
    parents: ["step-mkt-prompts", "step-mkt-donnees"],
    lessons: [
      [
        "tutorial",
        "La page « comment nous utilisons l'IA » qu'un client voudra lire",
        12,
        "Tu rédiges une note courte que tu peux joindre à une proposition : les usages, les garanties de confidentialité, les contrôles humains, la personne responsable. Le cadre européen sur l'IA exige déjà plus de transparence, et les clients ETI le demandent de plus en plus.",
      ],
      [
        "case",
        "Un client demande : « Qui a écrit ce livrable ? »",
        6,
        "Une question simple qui peut devenir inconfortable. Tu t'entraînes à répondre avec précision et sans te défendre : qui a produit, qui a vérifié, qui signe. La confiance vient de la clarté, pas du silence.",
      ],
    ],
  },
];

const conseilSteps: StepSpec[] = [
  {
    id: "step-cons-recherche",
    title: "Recherche documentaire accélérée",
    description: "Cartographier un sujet en une heure au lieu d'une journée, en gardant la trace de chaque source.",
    parents: [],
    lessons: [
      [
        "tutorial",
        "Cadrer une recherche pour qu'elle ramène des sources, pas des opinions",
        10,
        "Tu poses la question, le périmètre et les sources acceptables avant de lancer quoi que ce soit. L'assistant sert à balayer vite et à classer, tu gardes la décision sur ce qui compte. Chaque information retenue arrive avec son lien d'origine, sans exception.",
      ],
    ],
  },
  {
    id: "step-cons-synthese",
    title: "Synthétiser un dossier client",
    description: "Résumer cinquante pages de documents internes en une page utile, sans perdre ce qui fâche.",
    parents: [],
    lessons: [
      [
        "demo",
        "Du dossier de 80 pages à la note d'une page",
        9,
        "On part d'un dossier client volumineux et on construit la note en trois passes : faits, tensions, questions ouvertes. Tu vois comment demander à l'assistant de signaler ce qui est contradictoire entre deux documents plutôt que de lisser.",
      ],
    ],
  },
  {
    id: "step-cons-hypotheses",
    title: "Formuler et tester des hypothèses",
    description: "Poser trois hypothèses de départ et utiliser l'IA pour chercher ce qui les contredit.",
    parents: ["step-cons-recherche", "step-cons-synthese"],
    lessons: [
      [
        "tutorial",
        "Une hypothèse par phrase, une preuve contraire par hypothèse",
        11,
        "Tu apprends à écrire une hypothèse falsifiable, puis à demander à l'assistant le meilleur argument contre elle. L'exercice évite le biais de confirmation, très présent quand l'outil est trop aimable.",
      ],
      [
        "case",
        "L'hypothèse qui s'est effondrée au troisième jour",
        6,
        "Un cas de mission où une hypothèse séduisante a été démolie par un chiffre que personne n'avait demandé. Tu identifies à quel moment l'IA aurait pu le faire apparaître plus tôt.",
      ],
    ],
  },
  {
    id: "step-cons-donnees",
    title: "Analyser des données client sans code",
    description: "Explorer un fichier de ventes ou d'activité, repérer les écarts et poser les bonnes questions aux chiffres.",
    parents: ["step-cons-recherche"],
    lessons: [
      [
        "tutorial",
        "Nettoyer, regrouper, comparer : trois demandes pour comprendre un fichier",
        12,
        "Tu apprends à demander à l'assistant de décrire le fichier avant de l'analyser : colonnes, valeurs manquantes, doublons. Puis tu lui fais produire un tableau que tu vérifies sur un échantillon calculé à la main. Un chiffre non recalculé n'entre jamais dans un livrable.",
      ],
    ],
  },
  {
    id: "step-cons-storyline",
    title: "Construire la storyline d'une recommandation",
    description: "Passer d'un tas de constats à un message en trois temps que l'associé peut défendre devant un comité.",
    parents: ["step-cons-hypotheses"],
    lessons: [
      [
        "tutorial",
        "La pyramide en dix lignes : message, arguments, preuves",
        10,
        "Tu écris d'abord la conclusion que tu défendrais en vingt secondes dans un ascenseur. L'assistant propose ensuite deux structures de preuves, tu choisis celle qui répond à la vraie objection du client.",
      ],
    ],
  },
  {
    id: "step-cons-contradicteur",
    title: "L'IA comme contradicteur",
    description: "Faire attaquer son propre raisonnement par l'assistant avant que le client ne le fasse.",
    parents: ["step-cons-hypotheses", "step-cons-donnees"],
    lessons: [
      [
        "demo",
        "Une revue critique de dix minutes avant le comité",
        8,
        "On donne à l'assistant le rôle d'un directeur financier sceptique. Tu notes les trois objections qui reviennent et tu prépares une réponse chiffrée à chacune. Bien utilisé, l'outil remplace la relecture complaisante d'un collègue pressé.",
      ],
    ],
  },
  {
    id: "step-cons-livrable",
    title: "Produire un livrable client de bout en bout",
    description: "Assembler recherche, analyse et storyline en un livrable que le cabinet signe sans rougir.",
    parents: ["step-cons-storyline", "step-cons-contradicteur"],
    lessons: [
      [
        "case",
        "Un livrable en trois jours : où l'IA aide, où elle ne remplace rien",
        10,
        "On rejoue un livrable réel et on marque, page après page, qui a produit quoi : l'IA, la consultante, l'associé. Tu repères les deux endroits où l'IA a fait gagner une journée et les trois où seul le jugement humain pouvait trancher.",
      ],
    ],
  },
  {
    id: "step-cons-changement",
    title: "Accompagner le changement IA chez un client",
    description: "Aider une équipe cliente à adopter l'IA sans la brusquer : cas d'usage, résistances, mesure des gains.",
    parents: ["step-cons-contradicteur"],
    lessons: [
      [
        "case",
        "Une direction enthousiaste, des équipes inquiètes",
        9,
        "Un cas d'ETI industrielle : le comité de direction veut aller vite, les équipes craignent pour leurs postes. Tu construis un plan d'adoption en trois vagues avec un premier cas d'usage à gain visible pour les équipes elles-mêmes.",
      ],
    ],
  },
];

const devSteps: StepSpec[] = [
  {
    id: "step-dev-assistant",
    title: "Travailler avec un assistant de code",
    description: "Découper un problème pour que l'assistant le résolve bien, et reprendre la main au bon moment.",
    parents: [],
    lessons: [
      [
        "demo",
        "Ajouter une fonctionnalité en dix échanges",
        10,
        "On ajoute une fonctionnalité à une petite application, étape par étape. Tu vois comment un bon découpage, un test d'abord, puis le code, évite les allers-retours inutiles.",
      ],
      [
        "tutorial",
        "Quand lâcher l'assistant et reprendre le clavier",
        8,
        "Trois échanges sans progrès, un correctif qui en casse un autre, une réponse de plus en plus longue : ce sont les signaux pour reformuler ou écrire toi-même. Tu t'entraînes à repérer le moment sur un vrai échange.",
      ],
    ],
  },
  {
    id: "step-dev-contexte",
    title: "Donner le contexte du dépôt à l'assistant",
    description: "Fournir les conventions, les fichiers et les contraintes du projet pour obtenir du code qui s'intègre.",
    parents: ["step-dev-assistant"],
    lessons: [
      [
        "tutorial",
        "Le fichier de conventions : une page qui change la qualité des réponses",
        9,
        "Une page décrit l'architecture, les conventions de nommage, les commandes de test et ce qu'il ne faut jamais toucher. Tu la maintiens comme du code, avec une revue à chaque changement important.",
      ],
    ],
  },
  {
    id: "step-dev-revue",
    title: "Relire du code généré",
    description: "Lire le code d'un assistant comme celui d'un collègue junior : ce qui est correct, fragile ou superflu.",
    parents: ["step-dev-assistant"],
    lessons: [
      [
        "tutorial",
        "Une grille de relecture pour du code que tu n'as pas écrit",
        10,
        "Tu apprends à vérifier cinq points : le cas limite oublié, la dépendance inutile, l'erreur silencieuse, la fuite de données, le nom trompeur. Chaque point vient avec un exemple tiré d'un vrai dépôt interne.",
      ],
      [
        "case",
        "Une pull request de 400 lignes écrite en vingt minutes",
        12,
        "Tu relis une pull request générée pour l'outil de propositions : elle compile, les tests passent, et elle contient pourtant deux comportements que personne n'a demandés. Tu écris les trois commentaires de revue qui comptent.",
      ],
    ],
  },
  {
    id: "step-dev-debug",
    title: "Déboguer avec l'assistant",
    description: "Donner une erreur, une trace et le bon extrait de code pour trouver la cause, pas seulement un correctif qui masque le symptôme.",
    parents: ["step-dev-contexte"],
    lessons: [
      [
        "tutorial",
        "De la trace d'erreur à la cause : poser le bon problème",
        9,
        "Une trace, l'extrait de code concerné, ce que tu as déjà essayé : trois éléments suffisent. Tu demandes d'abord des hypothèses classées, tu vérifies la plus probable par un test, et tu refuses le correctif qui avale l'erreur.",
      ],
    ],
  },
  {
    id: "step-dev-tests",
    title: "Des tests qui décident vraiment",
    description: "Faire écrire des tests par l'IA, puis s'assurer qu'ils attrapent de vraies erreurs.",
    parents: ["step-dev-revue"],
    lessons: [
      [
        "tutorial",
        "Casser volontairement le code pour vérifier tes tests",
        10,
        "Un test qui passe toujours ne protège de rien. Tu introduis une erreur volontaire et tu vérifies que les tests générés la détectent. Sinon, tu les réécris.",
      ],
      [
        "case",
        "Le test généré qui vérifiait le bug",
        10,
        "Un assistant écrit un test à partir du code existant : il décrit ce que le code fait, pas ce qu'il doit faire, et valide donc l'erreur. Tu écris la règle attendue d'abord, puis tu compares.",
      ],
    ],
  },
  {
    id: "step-dev-securite",
    title: "Secrets et failles du code généré",
    description: "Reconnaître les failles classiques qu'un assistant introduit avec confiance : injections, secrets, validation absente.",
    parents: ["step-dev-revue"],
    lessons: [
      [
        "case",
        "Trois failles dans un code qui avait l'air propre",
        9,
        "Un module généré en quelques minutes passe la revue rapide, mais contient une clé en dur, une entrée non validée et une requête construite par concaténation. Tu les retrouves puis tu écris la règle d'équipe qui les prévient.",
      ],
      [
        "tutorial",
        "Ce qui ne doit jamais entrer dans un prompt",
        7,
        "Clés d'API, données de production, noms de clients : tu apprends à préparer un extrait de code qu'on peut coller sans risque, et ce qu'il faut faire le jour où une clé est partie dans une conversation.",
      ],
    ],
  },
  {
    id: "step-dev-dependances",
    title: "Dépendances : le paquet qui n'existe pas",
    description: "Vérifier chaque dépendance proposée par un assistant avant de l'installer : existence, mainteneurs, licence, nécessité.",
    parents: ["step-dev-securite"],
    lessons: [
      [
        "case",
        "L'assistant propose un paquet, personne ne l'a jamais vu",
        9,
        "Un nom de paquet plausible, une commande d'installation toute prête. Tu vérifies l'existence, la date de création, les mainteneurs et le nombre d'utilisateurs, puis tu décides s'il faut vraiment une dépendance de plus.",
      ],
    ],
  },
  {
    id: "step-dev-refactor",
    title: "Refactoriser avec l'IA sans rien casser",
    description: "Faire changer la structure d'un code existant par petits pas, filet de tests en place, diff relu à chaque étape.",
    parents: ["step-dev-contexte", "step-dev-tests"],
    lessons: [
      [
        "demo",
        "Découper un fichier de 600 lignes en quatre pas",
        11,
        "On part de tests qui passent, puis on demande un seul mouvement à la fois : extraire une fonction, déplacer, renommer. Après chaque pas, les tests tournent et tu relis le diff. On ne laisse jamais l'assistant réécrire tout le fichier d'un coup.",
      ],
    ],
  },
  {
    id: "step-dev-agents",
    title: "Agents de développement : tâches bornées",
    description: "Confier à un agent une tâche précise avec des critères de fin clairs, puis vérifier le résultat.",
    parents: ["step-dev-contexte", "step-dev-tests"],
    lessons: [
      [
        "tutorial",
        "Écrire la fiche d'une tâche qu'on peut déléguer",
        11,
        "Objectif, fichiers concernés, test qui doit passer, ce qu'il ne faut pas modifier. Une bonne fiche tient en dix lignes et se vérifie en regardant le diff, jamais en croyant le résumé de l'agent.",
      ],
      [
        "case",
        "L'agent a modifié trois fichiers qu'on ne lui avait pas confiés",
        10,
        "Un agent livre bien la tâche demandée, mais touche aussi la configuration et un fichier de test. Tu apprends à lire le périmètre du diff d'abord, à travailler dans un environnement isolé, et à rejeter ce qui sort de la fiche.",
      ],
    ],
  },
  {
    id: "step-dev-integration",
    title: "Intégrer un modèle dans un produit",
    description: "Appeler un modèle depuis une application : coûts, erreurs, délais, confidentialité des données.",
    parents: ["step-dev-contexte", "step-dev-securite"],
    lessons: [
      [
        "tutorial",
        "Un appel de modèle qui échoue proprement",
        12,
        "Délai dépassé, réponse vide, limite de débit : tu prévois chaque cas avec un message calme pour l'utilisateur et une trace côté serveur. Tu apprends aussi à garder les clés hors du navigateur et à choisir un modèle selon le coût réel d'un usage.",
      ],
    ],
  },
  {
    id: "step-dev-mcp",
    title: "MCP et outils : donner des mains au modèle",
    description: "Exposer un outil à un modèle de façon contrôlée : ce qu'il peut lire, écrire, et ce qui reste soumis à validation humaine.",
    parents: ["step-dev-contexte"],
    availableDaysAgo: 3,
    lessons: [
      [
        "tutorial",
        "Brancher l'assistant sur HubSpot en lecture seule",
        10,
        "Un outil, c'est une fonction avec un nom, des paramètres et une description que le modèle lit. Tu en définis un en lecture seule pour consulter une fiche contact, tu décides ce qui exige une confirmation, et tu vérifies ce que le modèle a réellement appelé.",
      ],
    ],
  },
  {
    id: "step-dev-rag",
    title: "Faire répondre un modèle depuis la base documentaire",
    description: "Retrouver les bons passages, les donner au modèle et exiger des réponses qui citent leurs sources.",
    parents: ["step-dev-integration"],
    lessons: [
      [
        "tutorial",
        "Du document au passage cité : une recherche qui nourrit une réponse",
        12,
        "Tu découpes les documents de la base du cabinet, tu retrouves les trois passages les plus proches d'une question et tu demandes au modèle de répondre uniquement avec eux, en citant l'identifiant du document. Sans passage pertinent, il doit dire qu'il ne sait pas.",
      ],
    ],
  },
  {
    id: "step-dev-evaluation",
    title: "Évaluer un modèle dans un produit",
    description: "Mesurer la qualité des réponses avec un jeu d'essai et un coût par usage, avant de les montrer à un utilisateur.",
    parents: ["step-dev-integration"],
    lessons: [
      [
        "tutorial",
        "Un jeu d'essai de vingt cas pour décider si on livre",
        11,
        "Vingt questions réelles, la réponse attendue pour chacune, et un critère simple : juste, partielle, fausse. Tu relances le jeu à chaque changement de prompt ou de modèle, et tu notes le coût par réponse à côté de la qualité.",
      ],
    ],
  },
  {
    id: "step-dev-gouvernance",
    title: "Règles du cabinet dans les pull requests",
    description: "Déclarer l'usage de l'IA dans une pull request, respecter la politique du cabinet et savoir ce qu'on doit pouvoir justifier.",
    parents: ["step-dev-dependances", "step-dev-agents"],
    lessons: [
      [
        "case",
        "La description de pull request qui rassure le relecteur",
        8,
        "Ce qui a été généré, ce qui a été relu, les tests ajoutés, les dépendances nouvelles. Tu écris une description honnête de trois blocs et tu vois pourquoi un relecteur qui sait où l'IA est intervenue relit mieux et plus vite.",
      ],
    ],
  },
];

const commercialSteps: StepSpec[] = [
  {
    id: "step-com-ciblage",
    title: "Préparer un rendez-vous avec l'IA",
    description: "Arriver en rendez-vous en connaissant le compte, son actualité et les questions qui comptent.",
    parents: [],
    lessons: [
      [
        "tutorial",
        "La fiche de préparation en quinze minutes",
        10,
        "Tu rassembles l'actualité du compte, les enjeux de son secteur et ce que le cabinet a déjà fait avec des clients proches. L'assistant structure, toi tu vérifies chaque fait important avant de t'en servir devant le client.",
      ],
    ],
  },
  {
    id: "step-com-compte-rendu",
    title: "Compte rendu et suivi dans HubSpot",
    description: "Transformer des notes brutes en compte rendu clair et en prochaines actions enregistrées dans le CRM.",
    parents: [],
    lessons: [
      [
        "demo",
        "De trois pages de notes à un suivi qui part dans l'heure",
        8,
        "Tu vois comment ordonner des notes prises à la volée : décisions, engagements, points ouverts. Chaque prochaine action reçoit un propriétaire et une date, puis part dans HubSpot sans ressaisie.",
      ],
    ],
  },
  {
    id: "step-com-objections",
    title: "S'entraîner aux objections",
    description: "Répéter les objections d'un directeur financier ou d'une DSI face à une assistante qui joue le rôle du client.",
    parents: [],
    lessons: [
      [
        "tutorial",
        "Un jeu de rôle qui te contredit pour de bon",
        9,
        "Tu décris le profil du client et l'assistant joue l'interlocuteur sceptique. Tu enchaînes cinq objections puis tu demandes un retour franc sur tes réponses. Le but est de t'entendre répondre avant le vrai rendez-vous.",
      ],
    ],
  },
  {
    id: "step-com-prospection",
    title: "Prospection personnalisée, jamais en série",
    description: "Écrire des messages d'approche qui montrent qu'on a lu l'actualité du compte, pas qu'on a rempli un modèle.",
    parents: ["step-com-ciblage"],
    lessons: [
      [
        "case",
        "Deux mails d'approche, un seul obtient une réponse",
        7,
        "Un mail générique bien écrit contre un mail court, appuyé sur un fait précis du client. Tu en tires une règle : une phrase d'accroche que seul ce destinataire peut recevoir.",
      ],
    ],
  },
  {
    id: "step-com-proposition",
    title: "Construire une proposition commerciale",
    description: "Produire en cinq jours une proposition claire, chiffrée et relue, en respectant le circuit du cabinet.",
    parents: ["step-com-prospection", "step-com-compte-rendu"],
    lessons: [
      [
        "tutorial",
        "De la trame à l'envoi en cinq jours ouvrés",
        12,
        "Tu suis le circuit du cabinet : cadrage avec l'associé, trame de storyline, relecture croisée. L'IA prépare les parties répétitives, toi tu écris ce qui fait la différence : la compréhension du problème du client.",
      ],
    ],
  },
  {
    id: "step-com-previsions",
    title: "Lire un pipeline, fiabiliser ses prévisions",
    description: "Repérer les opportunités qui stagnent et les prévisions trop optimistes grâce à une lecture assistée du CRM.",
    parents: ["step-com-compte-rendu"],
    lessons: [
      [
        "tutorial",
        "Les trois signaux d'une opportunité qui s'éteint",
        9,
        "Pas d'échange depuis trente jours, un seul interlocuteur, aucun budget cité. Tu apprends à demander à l'assistant de lister ces signaux dans une extraction du pipeline, puis à décider quoi faire de chaque opportunité.",
      ],
    ],
  },
  {
    id: "step-com-negociation",
    title: "Négocier et décider",
    description: "Préparer une négociation en listant ce qu'on peut céder, ce qu'on garde, et ce qu'on veut en échange.",
    parents: ["step-com-proposition", "step-com-objections"],
    lessons: [
      [
        "case",
        "Une remise demandée à dix jours de la signature",
        8,
        "Un cas de négociation avec un client ETI. Tu écris tes limites avant de commencer, l'assistant t'aide à imaginer les contreparties possibles, et tu décides seul de ce que tu proposes. La décision reste la tienne.",
      ],
    ],
  },
];

const operationsSteps: StepSpec[] = [
  {
    id: "step-ops-planning",
    title: "Planifier un projet avec l'IA",
    description: "Découper une mission en lots, estimer et ordonner, puis relire le planning avec l'œil de quelqu'un qui connaît l'équipe.",
    parents: [],
    lessons: [
      [
        "tutorial",
        "Un planning en une heure, relu en dix minutes",
        11,
        "L'assistant propose un découpage en lots et des durées. Toi, tu corriges avec ce qu'il ne sait pas : les congés, la disponibilité du client, la vitesse réelle de l'équipe. Tu apprends à lui demander ses hypothèses pour les contester une par une.",
      ],
    ],
  },
  {
    id: "step-ops-comptes-rendus",
    title: "Comptes rendus et actions de comité",
    description: "Sortir d'un comité un compte rendu fidèle et des actions assignées sous 24 heures.",
    parents: [],
    lessons: [
      [
        "demo",
        "Du comité du jeudi à la liste d'actions avant 18 heures",
        8,
        "Tu regardes la transcription d'un comité devenir un compte rendu en trois parties : décisions, actions, risques. Chaque action a un nom et une date. Une relecture finale vérifie que rien n'a été prêté à quelqu'un qui ne l'a pas dit.",
      ],
    ],
  },
  {
    id: "step-ops-risques",
    title: "Cartographier les risques d'une mission",
    description: "Lister les risques, les noter et préparer une réponse pour les trois qui comptent vraiment.",
    parents: ["step-ops-planning"],
    lessons: [
      [
        "tutorial",
        "Un registre de risques qu'on relit vraiment",
        9,
        "Dix risques maximum, chacun avec une probabilité, un impact, un propriétaire et une action. L'assistant t'aide à penser à ceux que tu n'as pas vus, tu retiens les trois que tu défendras au comité interne.",
      ],
    ],
  },
  {
    id: "step-ops-automatisation",
    title: "Automatiser une tâche répétitive",
    description: "Repérer une tâche qui revient chaque semaine et la confier à un enchaînement simple, avec un contrôle humain.",
    parents: ["step-ops-comptes-rendus"],
    lessons: [
      [
        "tutorial",
        "Choisir la bonne tâche à automatiser",
        10,
        "Fréquente, simple à décrire, peu risquée : voilà les trois critères. Tu en choisis une, tu la décris pas à pas et tu fixes l'endroit où un humain valide avant que quoi que ce soit parte chez le client.",
      ],
    ],
  },
  {
    id: "step-ops-reporting",
    title: "Un reporting projet qui se prépare presque seul",
    description: "Assembler chaque semaine l'avancement, les écarts et les décisions à prendre, à partir des données réelles du projet.",
    parents: ["step-ops-planning", "step-ops-automatisation"],
    lessons: [
      [
        "tutorial",
        "Du tableau de suivi à la note hebdomadaire",
        11,
        "L'assistant lit le tableau de suivi et rédige la note : avancement, écarts, décisions attendues. Tu contrôles trois chiffres à la main avant l'envoi. Si l'un est faux, tu corriges la source, pas seulement le texte.",
      ],
    ],
  },
  {
    id: "step-ops-arbitrage",
    title: "Arbitrer charge, délais et budget",
    description: "Présenter à un client des scénarios chiffrés quand le projet dérape, et recommander l'un d'eux.",
    parents: ["step-ops-risques", "step-ops-reporting"],
    lessons: [
      [
        "case",
        "Trois semaines de retard : que propose-t-on au client ?",
        9,
        "L'assistant déroule trois scénarios (réduire le périmètre, renforcer l'équipe, décaler). Toi, tu choisis celui que tu recommandes et tu écris pourquoi en cinq lignes. Le client attend une position, pas un menu.",
      ],
    ],
  },
  {
    id: "step-ops-pilotage-ia",
    title: "Piloter un projet d'adoption de l'IA",
    description: "Conduire un projet où l'objet livré est un changement d'usage : mesures de départ, premiers cas, suivi des équipes.",
    parents: ["step-ops-arbitrage"],
    lessons: [
      [
        "case",
        "Une adoption qui stagne à six semaines",
        9,
        "Les équipes ont accès aux outils mais ne s'en servent pas. Tu analyses ce qui manque : un cas d'usage clair, un référent, ou du temps dégagé. Tu bâtis un plan de relance en trois actions mesurables.",
      ],
    ],
  },
];

const stepSpecsByField: Record<string, StepSpec[]> = {
  marketing: marketingSteps,
  conseil: conseilSteps,
  developpement: devSteps,
  commercial: commercialSteps,
  operations: operationsSteps,
};

// ---------------------------------------------------------------------------
// Feed content
// ---------------------------------------------------------------------------

interface FeedSpec {
  id: string;
  fieldId: string;
  kind: FeedKind;
  daysAgo: number;
  hoursAgo?: number;
  title: string;
  summary: string;
  body?: string;
  url?: string;
  source?: string;
  tags: string[];
  stepId?: string;
}

const feedSpecs: FeedSpec[] = [
  // ----- Marketing (17 items over 10 days) -----
  {
    id: "feed-mkt-prompt-brief",
    fieldId: "marketing",
    kind: "prompt",
    daysAgo: 0,
    hoursAgo: 4,
    title: "Prompt : un brief de campagne en six questions",
    summary:
      "Un prompt à coller dans ton assistant pour sortir d'un échange avec l'associé avec un vrai brief d'une page. Il pose les six questions que l'on oublie toujours, dans le bon ordre.",
    body:
      "Tu es consultant marketing senior dans un cabinet de conseil. Je prépare une campagne et je veux un brief d'une page que je pourrai valider avec un associé.\n\nPose-moi UNE question à la fois, dans cet ordre, et attends ma réponse avant de continuer :\n1. Quel est l'objectif business (et pas l'objectif de communication) ?\n2. Qui est la cible, décrite par son problème et non par sa catégorie ?\n3. Qu'est-ce qui doit être vrai à la fin pour que ce soit un succès ? Donne-moi trois critères mesurables.\n4. Quelles sont les contraintes : ton, budget, délai, mentions interdites ?\n5. Quel exemple de contenu admires-tu, et lequel refuses-tu ?\n6. Qui valide, et sur quel critère ?\n\nQuand tu as les six réponses, rédige le brief en une page, avec un titre par section. Termine par les deux hypothèses les plus fragiles du brief, à vérifier avant de lancer la production.",
    tags: ["brief", "campagne", "prompt"],
  },
  {
    id: "feed-mkt-tool-crm",
    fieldId: "marketing",
    kind: "tool",
    daysAgo: 0,
    hoursAgo: 20,
    title: "Les CRM intègrent des assistants IA : à tester sur une séquence, pas sur toute la base",
    summary:
      "HubSpot et ses concurrents proposent désormais des fonctions d'IA générative directement dans les mails et les séquences. Teste-les sur une petite séquence, compare avec tes versions habituelles et garde la validation d'un humain avant envoi.",
    url: "https://www.hubspot.com",
    source: "HubSpot",
    tags: ["CRM", "HubSpot", "séquences"],
  },
  {
    id: "feed-mkt-skill-relecture",
    fieldId: "marketing",
    kind: "skill",
    daysAgo: 1,
    hoursAgo: 6,
    title: "Relire un texte IA comme un rédacteur en chef",
    summary:
      "Cinq vérifications à faire dans cet ordre : chiffres, noms propres, dates, citations, causalité. Un texte fluide n'est pas un texte exact, et c'est la relecture qui fait la différence entre les deux.",
    tags: ["relecture", "qualité", "vérification"],
  },
  {
    id: "feed-mkt-news-aiact",
    fieldId: "marketing",
    kind: "news",
    daysAgo: 1,
    hoursAgo: 22,
    title: "Règlement européen sur l'IA : former ses équipes n'est plus optionnel",
    summary:
      "Le règlement européen sur l'IA (AI Act) demande aux entreprises qui utilisent l'IA de s'assurer que leurs équipes la maîtrisent suffisamment. Pour un cabinet, c'est un argument commercial autant qu'une obligation.",
    url: "https://artificialintelligenceact.eu",
    source: "AI Act, texte et analyses",
    tags: ["réglementation", "AI Act", "formation"],
  },
  {
    id: "feed-mkt-project-lancement",
    fieldId: "marketing",
    kind: "project",
    daysAgo: 2,
    hoursAgo: 8,
    title: "Cas documenté : un lancement d'offre préparé en deux jours au lieu de six",
    summary:
      "Une équipe marketing de cabinet a préparé le lancement d'une nouvelle offre en enchaînant brief, déclinaisons par canal et relecture. Le gain de temps est réel, mais les deux tiers des corrections ont porté sur des faits, pas sur le style.",
    source: "Équipe contenu de la plateforme",
    tags: ["lancement", "cas client", "déclinaisons"],
  },
  {
    id: "feed-mkt-geo",
    fieldId: "marketing",
    kind: "skill",
    daysAgo: 3,
    title: "Être cité par les moteurs de réponse : le b.a.-ba",
    summary:
      "De plus en plus de décideurs posent leurs questions à un assistant avant de lancer une recherche web. Les pages qui y sont citées répondent clairement à une question précise, avec des définitions nettes, des sources et un auteur identifiable. Une nouvelle étape de ta carte te guide pas à pas.",
    tags: ["GEO", "contenu", "visibilité"],
    stepId: "step-mkt-geo",
  },
  {
    id: "feed-mkt-tool-figma",
    fieldId: "marketing",
    kind: "tool",
    daysAgo: 3,
    hoursAgo: 14,
    title: "Figma : construire un gabarit qui encaisse dix déclinaisons",
    summary:
      "Avant de demander quoi que ce soit à l'IA, il faut un gabarit propre : composants, variables de couleur, zones de texte contraintes. C'est ce qui protège la charte quand on produit vite.",
    url: "https://www.figma.com",
    source: "Figma",
    tags: ["Figma", "charte", "gabarits"],
  },
  {
    id: "feed-mkt-repo-trending",
    fieldId: "marketing",
    kind: "repo",
    daysAgo: 4,
    hoursAgo: 5,
    title: "Repérer les dépôts open source qui comptent, sans lire du code",
    summary:
      "La page des dépôts du moment sur GitHub est un excellent thermomètre : les outils d'automatisation, les générateurs de contenus et les agents qui montent y apparaissent avant la presse. Regarde le titre, la description et la date de dernière activité, rien de plus.",
    url: "https://github.com/trending",
    source: "GitHub",
    tags: ["veille", "open source", "outils"],
  },
  {
    id: "feed-mkt-prompt-cibles",
    fieldId: "marketing",
    kind: "prompt",
    daysAgo: 4,
    hoursAgo: 20,
    title: "Prompt : reformuler un message pour trois cibles",
    summary:
      "Un même message validé, décliné pour un directeur financier, un directeur des opérations et un dirigeant d'ETI. Le prompt garde l'idée centrale intacte et change l'angle, pas les faits.",
    body:
      "Voici un message validé par mon associé : [coller le message].\n\nRéécris-le trois fois, sans changer aucun fait ni aucun chiffre :\n- pour un directeur financier d'ETI (angle : risque, retour sur investissement, délai) ;\n- pour un directeur des opérations (angle : charge de travail, mise en œuvre, équipes) ;\n- pour un dirigeant d'ETI (angle : positionnement, concurrence, décision à prendre).\n\nContraintes : ton sobre et direct, pas de superlatifs, pas de formule toute faite, 80 mots maximum par version.\n\nÀ la fin, liste les mots que tu as dû changer pour adapter le ton, et signale tout endroit où tu as hésité à modifier un fait.",
    tags: ["déclinaison", "ciblage", "prompt"],
  },
  {
    id: "feed-mkt-news-modeles",
    fieldId: "marketing",
    kind: "news",
    daysAgo: 5,
    hoursAgo: 10,
    title: "Des modèles plus petits, installés chez l'entreprise : la tendance de fond",
    summary:
      "Mistral AI et d'autres éditeurs proposent des modèles que l'on peut faire tourner sur ses propres serveurs. Pour les cabinets, c'est la possibilité de garder les données des clients à la maison, avec un contrôle total des coûts.",
    url: "https://mistral.ai",
    source: "Mistral AI",
    tags: ["souveraineté", "modèles locaux", "confidentialité"],
  },
  {
    id: "feed-mkt-skill-voix",
    fieldId: "marketing",
    kind: "skill",
    daysAgo: 6,
    title: "Écrire dans la voix de la marque : la charte comme consigne",
    summary:
      "Une charte éditoriale en PDF ne sert à rien tant qu'elle n'est pas réduite à cinq règles courtes. Ce guide t'apprend à les extraire, à les tester sur un texte et à les partager à toute l'équipe.",
    tags: ["voix de marque", "charte", "consigne"],
  },
  {
    id: "feed-mkt-tool-notion",
    fieldId: "marketing",
    kind: "tool",
    daysAgo: 6,
    hoursAgo: 16,
    title: "Notion : transformer ta base de contenus en calendrier éditorial exploitable",
    summary:
      "Une base avec un statut, un propriétaire, un angle et une date de validation. Chaque ligne devient un brief pour l'assistant, chaque brouillon revient à « à relire ». Les contrôles humains deviennent visibles.",
    url: "https://www.notion.so",
    source: "Notion",
    tags: ["Notion", "calendrier éditorial", "process"],
  },
  {
    id: "feed-mkt-project-reporting",
    fieldId: "marketing",
    kind: "project",
    daysAgo: 7,
    hoursAgo: 12,
    title: "Cas documenté : un reporting mensuel de campagne préparé en une heure",
    summary:
      "Une chargée de marketing a relié ses données de campagne à un tableau de bord et a fait rédiger les commentaires par un assistant. Elle a conservé une règle : trois chiffres recalculés à la main avant chaque envoi à la direction.",
    source: "Équipe contenu de la plateforme",
    tags: ["reporting", "Looker Studio", "cas client"],
  },
  {
    id: "feed-mkt-prompt-critique",
    fieldId: "marketing",
    kind: "prompt",
    daysAgo: 8,
    title: "Prompt : analyse critique d'un brief client avant de commencer",
    summary:
      "Avant de produire quoi que ce soit, demande à l'assistant de chercher ce qui manque ou se contredit dans le brief reçu. Dix minutes bien placées, et trois aller-retours en moins avec le client.",
    body:
      "Voici un brief reçu d'un client : [coller le brief].\n\nAgis comme un directeur de création exigeant. Ne propose aucune idée pour l'instant.\n1. Liste les informations qui manquent pour travailler sérieusement.\n2. Relève les contradictions ou les ambiguïtés, en citant les phrases exactes.\n3. Dis ce que tu comprends être l'objectif réel, en une phrase, et ce qui te fait hésiter.\n4. Propose cinq questions à poser au client, de la plus importante à la moins importante.\n\nSi une information est absente, écris « non précisé » plutôt que de la déduire.",
    tags: ["brief", "client", "prompt"],
  },
  {
    id: "feed-mkt-news-complaisance",
    fieldId: "marketing",
    kind: "news",
    daysAgo: 8,
    hoursAgo: 20,
    title: "Papiers du jour : pourquoi les assistants ont tendance à te donner raison",
    summary:
      "Plusieurs travaux de recherche décrivent un biais bien connu : les modèles ont tendance à abonder dans le sens de l'utilisateur. Pour toi, la règle est simple : demande-leur toujours le meilleur argument contre ton idée.",
    url: "https://huggingface.co/papers",
    source: "Hugging Face, papiers du jour",
    tags: ["recherche", "biais", "esprit critique"],
  },
  {
    id: "feed-mkt-skill-mesure",
    fieldId: "marketing",
    kind: "skill",
    daysAgo: 9,
    hoursAgo: 8,
    title: "Mesurer sans tout croire : trois pièges des tableaux de bord de campagne",
    summary:
      "Un indicateur sans décision associée n'est que de la décoration. Les trois pièges à connaître : la moyenne qui masque tout, la corrélation prise pour une cause, et la période comparée qui n'est pas comparable.",
    tags: ["mesure", "reporting", "analyse"],
  },
  {
    id: "feed-mkt-tool-workspace",
    fieldId: "marketing",
    kind: "tool",
    daysAgo: 9,
    hoursAgo: 20,
    title: "Google Workspace : la relecture croisée à plusieurs, avec l'IA comme premier lecteur",
    summary:
      "Docs et Sheets intègrent désormais des assistants. Utilise-les comme premier lecteur pour repérer les incohérences, puis laisse un collègue faire la vraie relecture. L'IA prépare le terrain, elle ne signe pas.",
    url: "https://workspace.google.com",
    source: "Google Workspace",
    tags: ["relecture", "collaboration", "Google Workspace"],
  },

  // ----- Conseil -----
  {
    id: "feed-cons-prompt-contradicteur",
    fieldId: "conseil",
    kind: "prompt",
    daysAgo: 1,
    hoursAgo: 4,
    title: "Prompt : un directeur financier sceptique relit ta recommandation",
    summary:
      "À lancer avant le comité : l'assistant joue le rôle d'un directeur financier qui cherche la faille. Tu repars avec trois objections à préparer.",
    body:
      "Tu es directeur financier d'une ETI industrielle, sceptique et précis. Voici la recommandation que je vais présenter demain : [coller la recommandation].\n\nFais trois choses.\n1. Donne les trois objections les plus dures que tu poserais, chacune en une phrase.\n2. Pour chaque objection, indique le chiffre ou la preuve qui te ferait changer d'avis.\n3. Dis quelle partie de la recommandation te paraît la moins solide et pourquoi.\n\nNe me flatte pas, ne reformule pas ma recommandation et ne propose pas d'alternative : je veux seulement savoir où ça casse.",
    tags: ["recommandation", "comité", "revue critique"],
  },
  {
    id: "feed-cons-skill-synthese",
    fieldId: "conseil",
    kind: "skill",
    daysAgo: 3,
    hoursAgo: 6,
    title: "Synthétiser un dossier sans lisser les contradictions",
    summary:
      "Demande toujours à l'assistant de signaler ce qui se contredit entre deux documents, au lieu de proposer un résumé qui arrondit les angles. C'est dans les contradictions que se cachent les vrais sujets du client.",
    tags: ["synthèse", "dossier client", "analyse"],
  },
  {
    id: "feed-cons-news-gouvernance",
    fieldId: "conseil",
    kind: "news",
    daysAgo: 5,
    hoursAgo: 12,
    title: "Les directions générales veulent un cadre pour l'IA : l'occasion d'une mission",
    summary:
      "Entre l'AI Act et la pression des équipes, de plus en plus de comités de direction demandent une politique d'usage claire. C'est un point d'entrée naturel pour l'offre Transformation IA auprès des ETI.",
    url: "https://artificialintelligenceact.eu",
    source: "AI Act, texte et analyses",
    tags: ["gouvernance", "ETI", "offre"],
  },
  {
    id: "feed-cons-project-livrable",
    fieldId: "conseil",
    kind: "project",
    daysAgo: 8,
    hoursAgo: 6,
    title: "Cas documenté : une feuille de route data livrée en trois jours",
    summary:
      "Une équipe de conseil a bouclé un cadrage qui prenait une semaine en répartissant clairement les rôles : l'assistant pour balayer et structurer, les consultantes pour trancher, l'associé pour signer. Le temps gagné est allé dans l'écoute du client.",
    source: "Équipe contenu de la plateforme",
    tags: ["livrable", "data", "cas client"],
  },

  // ----- Développement -----
  {
    id: "feed-dev-repo-trending",
    fieldId: "developpement",
    kind: "repo",
    daysAgo: 1,
    hoursAgo: 10,
    title: "GitHub Trending : le thermomètre quotidien des outils pour développeurs",
    summary:
      "La page des dépôts du moment est le moyen le plus rapide de voir ce qui bouge côté agents, outils de test et frameworks. Regarde la dernière activité et le nombre de contributeurs avant d'adopter quoi que ce soit.",
    url: "https://github.com/trending",
    source: "GitHub",
    tags: ["veille", "open source", "outillage"],
  },
  {
    id: "feed-dev-prompt-revue",
    fieldId: "developpement",
    kind: "prompt",
    daysAgo: 3,
    hoursAgo: 12,
    title: "Prompt : relire un diff comme un collègue exigeant",
    summary:
      "À donner à un assistant avec un diff, pour une première relecture avant celle d'un humain. Il cherche les cas limites oubliés, les erreurs silencieuses et les noms trompeurs.",
    body:
      "Voici un diff : [coller le diff].\n\nRelis-le comme un développeur senior exigeant.\n1. Liste les cas limites non gérés.\n2. Signale toute erreur avalée silencieusement ou tout comportement qui change sans test.\n3. Relève les noms de variables ou de fonctions qui induisent en erreur.\n4. Dis si une dépendance ajoutée est nécessaire.\n\nPour chaque remarque, cite la ligne concernée. Si tu n'es pas sûr, écris « à vérifier » plutôt que d'affirmer.",
    tags: ["revue de code", "qualité"],
  },
  {
    id: "feed-dev-skill-secrets",
    fieldId: "developpement",
    kind: "skill",
    daysAgo: 6,
    hoursAgo: 8,
    title: "Les secrets n'entrent jamais dans un prompt",
    summary:
      "Clés d'API, mots de passe, jetons : on ne les colle ni dans un assistant ni dans un dépôt. Le bon réflexe est de passer par des variables d'environnement et de vérifier le diff avant chaque envoi.",
    tags: ["sécurité", "bonnes pratiques"],
  },
  {
    id: "feed-dev-news-modeles",
    fieldId: "developpement",
    kind: "news",
    daysAgo: 8,
    hoursAgo: 14,
    title: "Les modèles qui tournent en local deviennent assez bons pour de vrais usages",
    summary:
      "Pour un cabinet, faire tourner un modèle en interne évite d'envoyer les données des clients à l'extérieur. Il faut compter la maintenance, mais le compromis devient sérieux à regarder.",
    url: "https://huggingface.co/papers",
    source: "Hugging Face, papiers du jour",
    tags: ["modèles locaux", "souveraineté"],
  },

  // ----- Commercial -----
  {
    id: "feed-com-prompt-rdv",
    fieldId: "commercial",
    kind: "prompt",
    daysAgo: 1,
    hoursAgo: 14,
    title: "Prompt : la fiche de préparation d'un rendez-vous en quinze minutes",
    summary:
      "À utiliser la veille d'un premier rendez-vous. L'assistant structure ce que tu as trouvé sur le compte et te pose les questions que tu n'as pas pensé à te poser.",
    body:
      "Je rencontre demain le [fonction] d'une entreprise de [secteur]. Voici ce que je sais d'elle : [coller notes et liens].\n\nPrépare-moi une fiche d'une page :\n1. Ce que j'ai compris de sa situation, en cinq lignes.\n2. Trois hypothèses sur ses enjeux, avec ce qui les appuie.\n3. Cinq questions ouvertes à poser, de la plus importante à la moins importante.\n4. Ce que je ne dois pas affirmer parce que je ne l'ai pas vérifié.\n\nN'invente aucune information sur l'entreprise. Si un point manque, écris « à confirmer ».",
    tags: ["rendez-vous", "préparation"],
  },
  {
    id: "feed-com-skill-objections",
    fieldId: "commercial",
    kind: "skill",
    daysAgo: 4,
    hoursAgo: 8,
    title: "S'entraîner aux objections avec une assistante qui joue le client",
    summary:
      "Cinq objections, un retour franc de l'assistant, puis tu recommences. Dix minutes d'entraînement valent mieux que la préparation passive la veille d'un rendez-vous important.",
    tags: ["objections", "entraînement"],
  },
  {
    id: "feed-com-tool-hubspot",
    fieldId: "commercial",
    kind: "tool",
    daysAgo: 6,
    hoursAgo: 10,
    title: "HubSpot : des comptes rendus de rendez-vous qui se transforment en actions",
    summary:
      "Un compte rendu qui reste dans un document ne sert pas. L'enjeu est que chaque action ait un propriétaire et une date dans le CRM, sans ressaisie. Teste-le sur un seul compte avant de l'étendre.",
    url: "https://www.hubspot.com",
    source: "HubSpot",
    tags: ["CRM", "suivi", "HubSpot"],
  },
  {
    id: "feed-com-news-eti",
    fieldId: "commercial",
    kind: "news",
    daysAgo: 9,
    hoursAgo: 4,
    title: "Les ETI cherchent des interlocuteurs qui parlent d'usage, pas de technologie",
    summary:
      "Les directions d'ETI demandent des cas d'usage concrets et des garanties sur les données avant tout. Un argumentaire qui commence par la confidentialité et finit par un premier gain visible fonctionne mieux qu'une démonstration de fonctionnalités.",
    source: "Équipe contenu de la plateforme",
    tags: ["ETI", "argumentaire", "marché"],
  },

  // ----- Opérations -----
  {
    id: "feed-ops-prompt-compte-rendu",
    fieldId: "operations",
    kind: "prompt",
    daysAgo: 2,
    hoursAgo: 6,
    title: "Prompt : du compte rendu brut à la liste d'actions",
    summary:
      "À donner avec la transcription ou tes notes d'un comité. L'assistant sort décisions, actions et risques, avec un nom et une date pour chaque action.",
    body:
      "Voici la transcription ou les notes d'un comité de projet : [coller le texte].\n\nProduis un compte rendu en trois parties :\n1. Décisions prises (une phrase chacune).\n2. Actions : qui, quoi, pour quand. Si le responsable ou la date n'est pas dit, écris « à confirmer ».\n3. Risques ou points ouverts évoqués.\n\nN'attribue aucune action à quelqu'un qui ne l'a pas explicitement acceptée. Cite entre guillemets la phrase d'origine pour chaque décision.",
    tags: ["comité", "compte rendu", "actions"],
  },
  {
    id: "feed-ops-skill-automatisation",
    fieldId: "operations",
    kind: "skill",
    daysAgo: 4,
    hoursAgo: 12,
    title: "Choisir la bonne tâche à automatiser",
    summary:
      "Fréquente, simple à décrire, peu risquée : trois critères suffisent. Commence par une tâche où une erreur coûte peu, et garde un point de validation humaine avant tout envoi externe.",
    tags: ["automatisation", "méthode"],
  },
  {
    id: "feed-ops-tool-automatisation",
    fieldId: "operations",
    kind: "tool",
    daysAgo: 7,
    hoursAgo: 8,
    title: "Les outils d'automatisation sans code gagnent des assistants intégrés",
    summary:
      "Zapier, Make et n8n permettent d'enchaîner des étapes entre outils sans programmer, et proposent désormais des étapes d'IA. Commence par un flux de trois étapes que tu comprends entièrement.",
    url: "https://zapier.com",
    source: "Zapier",
    tags: ["no-code", "automatisation", "flux"],
  },
  {
    id: "feed-ops-project-adoption",
    fieldId: "operations",
    kind: "project",
    daysAgo: 9,
    hoursAgo: 6,
    title: "Cas documenté : une adoption de l'IA relancée en trois actions",
    summary:
      "Six semaines après le déploiement, l'usage stagnait. L'équipe projet a nommé un référent par service, choisi un premier cas d'usage visible et libéré une heure par semaine pour s'y exercer. L'usage a redémarré en quelques semaines.",
    source: "Équipe contenu de la plateforme",
    tags: ["adoption", "conduite du changement", "cas client"],
  },
];

// ---------------------------------------------------------------------------
// Progress plans
// ---------------------------------------------------------------------------

interface ProgressPlan {
  userId: string;
  /** step ids in the order they were finished (parents always before children) */
  done: string[];
  inProgress?: string;
  /** days since the most recent step was finished */
  lastDoneDaysAgo: number;
  /** days between two finished steps */
  paceDays: number;
  /** typical mastery for this person, 0..1 */
  baseScore: number;
}

const MKT_ORDER = [
  "step-mkt-brief-ia",
  "step-mkt-voix",
  "step-mkt-verifier",
  "step-mkt-variantes",
  "step-mkt-veille",
  "step-mkt-donnees",
  "step-mkt-visuels",
  "step-mkt-persona",
  "step-mkt-calendrier",
  "step-mkt-prompts",
  "step-mkt-pipeline",
];
const DEV_ORDER = [
  "step-dev-assistant",
  "step-dev-contexte",
  "step-dev-revue",
  "step-dev-debug",
];
const CONS_ORDER = ["step-cons-recherche", "step-cons-synthese", "step-cons-hypotheses", "step-cons-donnees", "step-cons-storyline", "step-cons-contradicteur"];

const progressPlans: ProgressPlan[] = [
  // Nora (the hero): six steps done (about 40% of the map), one in progress
  { userId: "user-nora", done: MKT_ORDER.slice(0, 6), inProgress: "step-mkt-calendrier", lastDoneDaysAgo: 4, paceDays: 6, baseScore: 0.72 },
  // Ahead
  { userId: "user-lea", done: MKT_ORDER, inProgress: "step-mkt-mesure", lastDoneDaysAgo: 2, paceDays: 5, baseScore: 0.88 },
  { userId: "user-valentin", done: MKT_ORDER.slice(0, 9), inProgress: "step-mkt-prompts", lastDoneDaysAgo: 3, paceDays: 6, baseScore: 0.82 },
  // In between
  { userId: "user-helene", done: MKT_ORDER.slice(0, 7), inProgress: "step-mkt-persona", lastDoneDaysAgo: 5, paceDays: 7, baseScore: 0.74 },
  { userId: "user-mathis", done: MKT_ORDER.slice(0, 5), inProgress: "step-mkt-donnees", lastDoneDaysAgo: 6, paceDays: 8, baseScore: 0.7 },
  // Behind
  { userId: "user-victor", done: ["step-mkt-brief-ia", "step-mkt-verifier"], inProgress: "step-mkt-voix", lastDoneDaysAgo: 19, paceDays: 14, baseScore: 0.55 },
  { userId: "user-maya", done: ["step-mkt-brief-ia"], inProgress: "step-mkt-verifier", lastDoneDaysAgo: 21, paceDays: 14, baseScore: 0.5 },
  // Other departments
  { userId: "user-eva", done: CONS_ORDER, inProgress: "step-cons-livrable", lastDoneDaysAgo: 1, paceDays: 7, baseScore: 0.86 },
  { userId: "user-oscar", done: CONS_ORDER.slice(0, 3), inProgress: "step-cons-donnees", lastDoneDaysAgo: 6, paceDays: 9, baseScore: 0.68 },
  { userId: "user-melanie", done: CONS_ORDER.slice(0, 4), inProgress: "step-cons-storyline", lastDoneDaysAgo: 4, paceDays: 8, baseScore: 0.78 },
  { userId: "user-leila", done: ["step-com-ciblage"], inProgress: "step-com-compte-rendu", lastDoneDaysAgo: 24, paceDays: 10, baseScore: 0.5 },
  {
    userId: "user-ilyes",
    done: ["step-com-ciblage", "step-com-compte-rendu", "step-com-objections", "step-com-prospection"],
    inProgress: "step-com-proposition",
    lastDoneDaysAgo: 3,
    paceDays: 8,
    baseScore: 0.74,
  },
  { userId: "user-julie", done: ["step-ops-planning", "step-ops-comptes-rendus", "step-ops-risques"], inProgress: "step-ops-automatisation", lastDoneDaysAgo: 5, paceDays: 8, baseScore: 0.7 },
  // Laure (the developer demo): four steps done (about 30% of the map), generated tests in progress
  { userId: "user-laure", done: DEV_ORDER, inProgress: "step-dev-tests", lastDoneDaysAgo: 3, paceDays: 7, baseScore: 0.74 },
  { userId: "user-lou", done: ["step-dev-assistant", "step-dev-revue", "step-dev-contexte"], inProgress: "step-dev-tests", lastDoneDaysAgo: 7, paceDays: 9, baseScore: 0.76 },
];

// ---------------------------------------------------------------------------
// Tutor messages (Nora's earlier exchange)
// ---------------------------------------------------------------------------

type TutorLine = { role: TutorMessage["role"]; daysAgo: number; hoursAgo: number; content: string };

const tutorScript: TutorLine[] = [
  {
    role: "user",
    daysAgo: 2,
    hoursAgo: 3,
    content:
      "Je prépare le webinaire de janvier sur l'offre Transformation IA. Je dois écrire le programme et l'invitation. Je ne sais pas par où commencer, tu m'aides ?",
  },
  {
    role: "assistant",
    daysAgo: 2,
    hoursAgo: 3,
    content:
      "Oui. Commence par l'étape 1 de ton workflow d'événement, le cadrage : objectif, public, thème, date. Pour ce webinaire, l'objectif business est clair : ouvrir des rendez-vous avec des ETI. Écris-le en une phrase, puis nomme ton public par son problème (« une direction qui veut s'y mettre sans savoir par où »), pas par sa taille.\n\nSi tu as ces deux phrases, le programme se décide presque tout seul. Tu veux qu'on les écrive ensemble ?",
  },
  {
    role: "user",
    daysAgo: 2,
    hoursAgo: 2,
    content: "Oui. Je peux coller un extrait du dernier appel d'offres d'un client pour m'aider à cibler ?",
  },
  {
    role: "assistant",
    daysAgo: 2,
    hoursAgo: 2,
    content:
      "Pas tel quel. Dans la politique IA du cabinet, un document de client doit d'abord être anonymisé : retire le nom de l'entreprise, arrondis les chiffres et enlève ce qui permettrait de la reconnaître. Ensuite, oui, on peut s'en servir.\n\nGarde l'esprit : ce qui nous intéresse, c'est le type de problème que les ETI formulent, pas leur identité. Donne-moi trois phrases anonymisées et je te propose les deux angles les plus prometteurs pour le programme.",
  },
  {
    role: "user",
    daysAgo: 1,
    hoursAgo: 4,
    content: "Merci, ça m'a débloquée. Je pense à une invitation mail et à un post LinkedIn de l'associé sponsor. C'est assez ?",
  },
  {
    role: "assistant",
    daysAgo: 1,
    hoursAgo: 4,
    content:
      "C'est un bon départ, mais regarde ton objectif : un rendez-vous obtenu, pas des inscrits. L'invitation remplit la salle, la relance par les business developers (étape 5) fait le reste. Prévois aussi le suivi à J+1, un remerciement court envoyé par Hélène, et l'appel à J+2.\n\nTa prochaine étape sur la carte, le calendrier éditorial, va justement t'aider à placer ces trois temps sur trois mois. Mesure le tout dans HubSpot.",
  },
];

// ---------------------------------------------------------------------------
// Builder
// ---------------------------------------------------------------------------

function computeDepths(specs: StepSpec[]): Map<string, number> {
  const byId = new Map(specs.map((s) => [s.id, s]));
  const depths = new Map<string, number>();
  const visit = (id: string, trail: string[]): number => {
    const known = depths.get(id);
    if (known !== undefined) return known;
    if (trail.includes(id)) throw new Error(`Cycle in roadmap: ${[...trail, id].join(" > ")}`);
    const spec = byId.get(id);
    if (!spec) throw new Error(`Unknown roadmap step: ${id}`);
    const depth = spec.parents.length === 0 ? 0 : 1 + Math.max(...spec.parents.map((p) => visit(p, [...trail, id])));
    depths.set(id, depth);
    return depth;
  };
  specs.forEach((s) => visit(s.id, []));
  return depths;
}

function buildSteps(now: Date): { steps: RoadmapStep[]; lessons: Lesson[] } {
  const steps: RoadmapStep[] = [];
  const lessons: Lesson[] = [];
  for (const [fieldId, specs] of Object.entries(stepSpecsByField)) {
    const depths = computeDepths(specs);
    for (const spec of specs) {
      const depth = depths.get(spec.id) ?? 0;
      const availableDaysAgo = spec.availableDaysAgo ?? 120 - depth * 14;
      steps.push({
        id: spec.id,
        fieldId,
        title: spec.title,
        description: spec.description,
        parentIds: spec.parents,
        depth,
        availableFrom: ago(now, availableDaysAgo),
        createdAt: ago(now, availableDaysAgo + 1),
      });
      spec.lessons.forEach(([kind, title, minutes, content], index) => {
        lessons.push({
          id: `lesson-${spec.id.replace(/^step-/, "")}-${index + 1}`,
          stepId: spec.id,
          kind,
          title,
          content,
          minutes,
          position: index,
        });
      });
    }
  }
  return { steps, lessons };
}

function buildFeed(now: Date): FeedItem[] {
  return feedSpecs
    .map((f) => ({
      id: f.id,
      fieldId: f.fieldId,
      kind: f.kind,
      title: f.title,
      summary: f.summary,
      body: f.body ?? null,
      sourceUrl: f.url ?? null,
      sourceName: f.source ?? null,
      tags: f.tags,
      publishedAt: ago(now, f.daysAgo, f.hoursAgo ?? 0),
      stepId: f.stepId ?? null,
      publishedBy: "user-malik",
    }))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

function buildProgress(now: Date): Progress[] {
  const rows: Progress[] = [];
  for (const plan of progressPlans) {
    plan.done.forEach((stepId, index) => {
      const completedDaysAgo = plan.lastDoneDaysAgo + plan.paceDays * (plan.done.length - 1 - index);
      // Small deterministic variation so scores don't all look identical.
      const variation = (((index * 7) % 5) - 2) * 0.04;
      const score = Math.min(1, Math.max(0.3, Math.round((plan.baseScore + variation) * 100) / 100));
      rows.push({
        userId: plan.userId,
        stepId,
        status: "done",
        score,
        startedAt: ago(now, completedDaysAgo + Math.min(3, plan.paceDays - 1)),
        completedAt: ago(now, completedDaysAgo),
      });
    });
    if (plan.inProgress) {
      rows.push({
        userId: plan.userId,
        stepId: plan.inProgress,
        status: "in_progress",
        score: 0.3,
        startedAt: ago(now, Math.max(1, Math.min(plan.lastDoneDaysAgo - 1, 3))),
        completedAt: null,
      });
    }
  }
  return rows;
}

// Laure's earlier exchange: real work on the proposal tool, in the order she lived it.
const laureTutorScript: TutorLine[] = [
  {
    role: "user",
    daysAgo: 6,
    hoursAgo: 5,
    content:
      "J'ai demandé à mon assistant d'écrire les tests de la fonction qui calcule le prix d'une proposition. Ils passent tous du premier coup. C'est bon signe, non ?",
  },
  {
    role: "assistant",
    daysAgo: 6,
    hoursAgo: 5,
    content:
      "Pas forcément. Un test écrit à partir du code décrit ce que le code fait, pas ce qu'il doit faire : s'il y a une erreur dans le calcul, le test la valide aussi.\n\nFais l'inverse. Écris trois cas à partir de la règle du cabinet (remise de volume, forfait minimum, TVA), avec le résultat que tu calcules à la main, puis compare avec ce que l'assistant a produit. Si un de ses tests contredit ta règle, tu as trouvé quelque chose.",
  },
  {
    role: "user",
    daysAgo: 4,
    hoursAgo: 3,
    content:
      "J'ai trouvé un cas : le forfait minimum n'est pas appliqué en dessous de trois jours. Les tests générés l'avaient laissé passer. Pour vérifier que mes tests attrapent vraiment quelque chose, je fais quoi ?",
  },
  {
    role: "assistant",
    daysAgo: 4,
    hoursAgo: 3,
    content:
      "Bravo, c'est exactement le réflexe. Pour la suite, casse le code volontairement : remplace un « supérieur ou égal » par un « supérieur », supprime la ligne du forfait, et relance les tests. Chaque erreur introduite doit faire échouer au moins un test. Ceux qui restent verts ne protègent de rien.\n\nC'est justement l'exercice de ton étape en cours, « Des tests qui décident vraiment ». Garde le cas du forfait minimum comme premier test de référence.",
  },
  {
    role: "user",
    daysAgo: 1,
    hoursAgo: 6,
    content:
      "Autre question. Je voudrais brancher un modèle dans le générateur de propositions pour écrire la section « Compréhension du besoin » à partir des notes de qualification. Je peux envoyer les notes telles quelles au modèle ?",
  },
  {
    role: "assistant",
    daysAgo: 1,
    hoursAgo: 6,
    content:
      "Pas tel quel. Dans la politique IA du cabinet, des notes de qualification contiennent des informations de client : tu n'envoies que ce qui est nécessaire, sans nom ni chiffre qui permettrait d'identifier l'entreprise, et la clé reste côté serveur, jamais dans le navigateur.\n\nPrévois aussi ce qui se passe quand l'appel échoue ou que la réponse est vide : un message calme pour le business developer et une trace pour toi, sans identifiant HubSpot dans les journaux. Tu verras tout ça dans l'étape « Intégrer un modèle dans un produit », un peu plus loin sur ta carte.",
  },
];

function buildTutorMessages(now: Date): TutorMessage[] {
  const build = (userId: string, prefix: string, script: TutorLine[]): TutorMessage[] =>
    script.map((m, i) => ({
      id: `msg-${prefix}-${i + 1}`,
      userId,
      role: m.role,
      content: m.content,
      // Assistant replies land a minute after the question.
      createdAt: ago(now, m.daysAgo, m.hoursAgo - (m.role === "assistant" ? 0.02 : 0)),
    }));
  return [...build(DEMO_USER_ID, "nora", tutorScript), ...build("user-laure", "laure", laureTutorScript)];
}

/** The whole demo world. Relative dates are anchored on `now`. */
export function buildSeedData(now: Date = new Date()): SeedData {
  const { steps, lessons } = buildSteps(now);
  const users: User[] = userSpecs.map((u) => ({
    id: u.id,
    name: u.name,
    email: emailFor(u.name, u.access),
    access: u.access,
    companyId: u.companyId,
    roleId: u.roleId,
    createdAt: ago(now, u.accountAgeDays),
  }));
  const surveys: SurveyResponse[] = Object.entries(surveyAnswers).map(([userId, s]) => ({
    userId,
    answers: s.answers,
    completedAt: ago(now, s.daysAgo),
  }));
  return {
    companies: [company],
    fields,
    roles,
    users,
    surveys,
    feed: buildFeed(now),
    steps,
    lessons,
    progress: buildProgress(now),
    tutorMessages: buildTutorMessages(now),
  };
}

/** Throws if the seed breaks a rule the app relies on. Run by scripts/seed.ts. */
export function assertSeedConsistent(seed: SeedData): void {
  const fail: (msg: string) => never = (msg) => {
    throw new Error(`Seed inconsistency: ${msg}`);
  };
  const stepById = new Map(seed.steps.map((s) => [s.id, s]));
  const userById = new Map(seed.users.map((u) => [u.id, u]));
  const fieldIds = new Set(seed.fields.map((f) => f.id));
  const roleIds = new Set(seed.roles.map((r) => r.id));
  const workflowIds = new Set(seed.companies.flatMap((c) => c.workflows.map((w) => w.id)));

  for (const s of seed.steps) {
    if (!fieldIds.has(s.fieldId)) fail(`step ${s.id} has unknown field ${s.fieldId}`);
    const parents = s.parentIds.map((p) => stepById.get(p) ?? fail(`step ${s.id} has unknown parent ${p}`));
    const expected = parents.length === 0 ? 0 : 1 + Math.max(...parents.map((p) => p.depth));
    if (s.depth !== expected) fail(`step ${s.id} depth ${s.depth}, expected ${expected}`);
    if (parents.some((p) => p.fieldId !== s.fieldId)) fail(`step ${s.id} has a parent in another field`);
    if (!seed.lessons.some((l) => l.stepId === s.id)) fail(`step ${s.id} has no lesson`);
  }
  for (const r of seed.roles) {
    if (!fieldIds.has(r.fieldId)) fail(`role ${r.id} has unknown field`);
    r.workflowIds.forEach((w) => workflowIds.has(w) || fail(`role ${r.id} has unknown workflow ${w}`));
  }
  for (const u of seed.users) {
    if (u.roleId && !roleIds.has(u.roleId)) fail(`user ${u.id} has unknown role`);
  }
  for (const f of seed.feed) {
    if (!fieldIds.has(f.fieldId)) fail(`feed ${f.id} has unknown field`);
    if (f.stepId && !stepById.has(f.stepId)) fail(`feed ${f.id} points to unknown step`);
    if (f.kind === "prompt" && !f.body) fail(`prompt ${f.id} has no body`);
  }
  for (const survey of seed.surveys) {
    if (!userById.has(survey.userId)) fail(`survey of unknown user ${survey.userId}`);
  }

  const doneByUser = new Map<string, Map<string, Progress>>();
  for (const p of seed.progress) {
    const step = stepById.get(p.stepId) ?? fail(`progress on unknown step ${p.stepId}`);
    const user = userById.get(p.userId) ?? fail(`progress of unknown user ${p.userId}`);
    const role = seed.roles.find((r) => r.id === user.roleId);
    if (!role || role.fieldId !== step.fieldId) fail(`${p.userId} has progress outside their field (${p.stepId})`);
    const rows = doneByUser.get(p.userId) ?? new Map<string, Progress>();
    rows.set(p.stepId, p);
    doneByUser.set(p.userId, rows);
  }
  for (const [userId, rows] of doneByUser) {
    for (const p of rows.values()) {
      for (const parentId of stepById.get(p.stepId)?.parentIds ?? []) {
        const parent = rows.get(parentId);
        if (!parent || parent.status !== "done") fail(`${userId}: ${p.stepId} started before parent ${parentId} is done`);
        if (p.status === "done" && parent.completedAt && p.completedAt && parent.completedAt > p.completedAt) {
          fail(`${userId}: ${p.stepId} finished before its parent ${parentId}`);
        }
      }
    }
  }
}
