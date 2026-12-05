/**
 * The contract between the engine (Lane B) and the screens (Lane A).
 * Changing this file breaks the other lane: say it in the chat, add one line to docs/LOG.md,
 * and merge to main right away. Dates are ISO 8601 strings everywhere.
 */

// ---------- Access ----------

/** admin: everything · supplier: FDE + content (company setup, feed, roadmap, lessons) · hr: own company · employee: own data */
export type AccessLevel = "admin" | "supplier" | "hr" | "employee";

export interface Session {
  userId: string;
  access: AccessLevel;
  /** null for admin and supplier (they are platform-side, not inside a client company) */
  companyId: string | null;
  /** expiry, epoch milliseconds */
  exp: number;
}

// ---------- Company setup (done by the supplier / FDE) ----------

export interface Workflow {
  id: string;
  name: string;
  /** one or two sentences: how this is done inside the company */
  description: string;
}

export interface Company {
  id: string;
  name: string;
  sector: string;
  objectives: string[];
  /** tools the company uses (HubSpot, Notion, Figma…) */
  stack: string[];
  workflows: Workflow[];
  /** which AI the company plugs in; shown in the UI to make sovereignty visible. Never holds a key. */
  aiProviderLabel: string;
}

// ---------- Fields and roles ----------

/** Card family from the style guide: one colour per family. */
export type Family = "creatifs" | "tech" | "conseil" | "terrain";

/** A shared job area. Feed items, roadmap steps and lessons belong to a field, across every company. */
export interface Field {
  id: string; // "marketing", "developpement", "conseil", "commercial", "operations"
  name: string; // "Marketing"
  family: Family;
}

export interface RoleCard {
  /** card name, French, real job: "La Marketeuse" */
  title: string;
  /** key of the card art in app/public (Lane A): "marketing", "dev", "conseil"… */
  imageKey: string;
}

/** A job title at one company, pointing to a field. */
export interface CompanyRole {
  id: string;
  companyId: string;
  fieldId: string;
  title: string; // "Chargée de marketing"
  family: Family;
  card: RoleCard;
  /** ids of Company.workflows this role takes part in */
  workflowIds: string[];
  /** extra tools for this role on top of Company.stack */
  tools: string[];
}

// ---------- Users ----------

export interface User {
  id: string;
  name: string;
  email: string;
  access: AccessLevel;
  /** null for admin and supplier */
  companyId: string | null;
  /** set for employees (and optionally hr) */
  roleId: string | null;
  createdAt: string;
}

// ---------- Onboarding survey ----------

export type SurveyQuestionKind = "single" | "multi" | "scale" | "text";

export interface SurveyQuestion {
  id: string;
  kind: SurveyQuestionKind;
  label: string; // French
  help?: string;
  /** for single / multi */
  options?: { value: string; label: string }[];
  /** for scale: 1..max */
  scaleMax?: number;
  scaleLabels?: { min: string; max: string };
  required: boolean;
}

/** question id → answer (string for single/text, string[] for multi, number for scale) */
export type SurveyAnswers = Record<string, string | string[] | number>;

export interface SurveyResponse {
  userId: string;
  answers: SurveyAnswers;
  completedAt: string;
}

// ---------- Feed (Le fil) ----------

export type FeedKind = "skill" | "repo" | "prompt" | "tool" | "project" | "news";

export interface FeedItem {
  id: string;
  fieldId: string;
  kind: FeedKind;
  title: string;
  /** 2–3 sentences, French */
  summary: string;
  /** full text for prompts (and optional longer body for other kinds) */
  body: string | null;
  sourceUrl: string | null;
  sourceName: string | null;
  tags: string[];
  publishedAt: string;
  /** roadmap step this item introduced, if any */
  stepId: string | null;
  /** user id of the supplier/admin who published it; null for automatic intake (later) */
  publishedBy: string | null;
}

// ---------- Roadmap (Ma carte) ----------

export interface RoadmapStep {
  id: string;
  fieldId: string;
  title: string;
  description: string;
  /** the tree: a step is available once every parent is done */
  parentIds: string[];
  /** depth in the tree, 0 = root; used for layout */
  depth: number;
  /** when the step became available; future = not yet visible as available */
  availableFrom: string;
  createdAt: string;
}

export type LessonKind = "demo" | "case" | "tutorial";

export interface Lesson {
  id: string;
  stepId: string;
  kind: LessonKind;
  title: string;
  content: string;
  minutes: number;
  /** order inside the step */
  position: number;
}

export type StepStatus = "locked" | "available" | "in_progress" | "done";

/** Stored only for in_progress and done; other statuses are computed. */
export interface Progress {
  userId: string;
  stepId: string;
  status: Extract<StepStatus, "in_progress" | "done">;
  /** mastery 0..1 */
  score: number;
  startedAt: string;
  completedAt: string | null;
}

/** A step as one employee sees it. */
export interface RoadmapNode extends RoadmapStep {
  status: StepStatus;
  /** availableFrom within the last 30 days */
  isNew: boolean;
  /** mastery 0..1 (0 not started, 0.5 in progress, 1 done) */
  mastery: number;
  lessons: Lesson[];
}

export interface Roadmap {
  field: Field;
  nodes: RoadmapNode[];
}

// ---------- Progress views ----------

export interface SkillMastery {
  stepId: string;
  title: string;
  mastery: number;
}

/** Drives the employee's card (level numeral, colouring) and the HR deck. */
export interface EmployeeOverview {
  user: User;
  role: CompanyRole | null;
  field: Field | null;
  /** 1..5, shown as a Roman numeral */
  level: 1 | 2 | 3 | 4 | 5;
  skills: SkillMastery[];
  doneCount: number;
  inProgressCount: number;
  /** steps currently done + available + in progress (locked excluded) */
  reachableCount: number;
  totalCount: number;
  newStepsCount: number;
  hasSurvey: boolean;
  lastActivityAt: string | null;
}

export interface TeamGap {
  step: RoadmapStep;
  fieldId: string;
  /** share of the field's employees who finished it, 0..1 */
  completionRate: number;
  employeesConcerned: number;
}

export interface HrTeamView {
  company: Company;
  employees: EmployeeOverview[];
  gaps: TeamGap[];
  aheadIds: string[];
  behindIds: string[];
}

// ---------- Tutor (Le tuteur) ----------

export interface TutorMessage {
  id: string;
  userId: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

/** Everything the tutor knows, assembled on the server for each request. */
export interface TutorContext {
  company: Company;
  role: CompanyRole;
  field: Field;
  user: User;
  survey: SurveyResponse | null;
  overview: EmployeeOverview;
  roadmap: Roadmap;
  latestFeed: FeedItem[];
}

// ---------- Inputs for writes (validated with zod in lib/engine/validation.ts) ----------

export interface NewFeedItemInput {
  fieldId: string;
  kind: FeedKind;
  title: string;
  summary: string;
  body?: string | null;
  sourceUrl?: string | null;
  sourceName?: string | null;
  tags: string[];
  /** optionally create a new roadmap step linked to the item, in the same write */
  newStep?: NewRoadmapStepInput | null;
}

export interface NewRoadmapStepInput {
  fieldId: string;
  title: string;
  description: string;
  parentIds: string[];
  /** defaults to now */
  availableFrom?: string;
}

export interface NewLessonInput {
  stepId: string;
  kind: LessonKind;
  title: string;
  content: string;
  minutes: number;
}

export interface CompanySetupInput {
  companyId: string;
  objectives: string[];
  stack: string[];
  workflows: Workflow[];
  aiProviderLabel?: string;
}
