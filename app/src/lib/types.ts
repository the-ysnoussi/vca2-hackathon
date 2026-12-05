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
  /** user id of the supplier/admin who published it; null for automatic intake */
  publishedBy: string | null;
  /** id of the source in lib/feed/sources.ts (followable); null/absent for items written by our content team */
  sourceId?: string | null;
}

// ---------- Feed interactions (star, save for later, follow a source) ----------

export interface FeedInteraction {
  userId: string;
  feedItemId: string;
  starred: boolean;
  saved: boolean;
  updatedAt: string;
}

export type FeedFilter = "all" | "saved" | "starred" | "following";

/** One post as one employee sees it. */
export interface FeedEntryView {
  item: FeedItem;
  starred: boolean;
  saved: boolean;
  sourceFollowed: boolean;
  /** colleagues of the same company who starred it (the viewer included) */
  starCount: number;
}

export interface FeedSourceSummary {
  id: string;
  name: string;
  /** items of this source in the field's feed */
  itemCount: number;
  followed: boolean;
}

export interface FeedView {
  field: Field;
  filter: FeedFilter;
  kind: FeedKind | null;
  entries: FeedEntryView[];
  sources: FeedSourceSummary[];
  counts: { all: number; saved: number; starred: number; following: number };
  /** when the newest ingested item was published (shows "mis à jour …") */
  lastUpdatedAt: string | null;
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

// ---------- Personal lessons (lesson-architect, grader) ----------

export type LessonSectionKind = "hook" | "explain" | "example" | "exercise" | "check";

export interface LessonSection {
  kind: LessonSectionKind;
  title: string;
  /** French prose, short paragraphs; may contain "- " lists. No HTML, no markdown tables. */
  body: string;
  /** hook and check: the question asked to the learner */
  question?: string | null;
  /** hook and check: optional choices (the first is not necessarily right) */
  options?: string[] | null;
  /** check: what a good answer contains (shown after the learner answers) */
  answerKey?: string | null;
  /** exercise only */
  exercise?: {
    instructions: string;
    /** what the learner hands in, e.g. "un post LinkedIn de 120 à 180 mots" */
    deliverable: string;
    /** the company workflow step it lives in, e.g. "wf-content · s3 Rédaction" */
    workflowStep: string | null;
  } | null;
}

export interface RubricCriterion {
  id: string;
  criterion: string;
  whatGoodLooksLike: string;
}

export interface LessonSource {
  kind: "feed" | "kb";
  /** FeedItem.id or KB doc id */
  refId: string;
  label: string;
  url: string | null;
}

export interface LessonPlan {
  id: string;
  userId: string;
  stepId: string;
  objective: string;
  /** the company objective it serves, quoted from the KB */
  companyObjective: string;
  whyForYou: string;
  sections: LessonSection[];
  rubric: RubricCriterion[];
  sources: LessonSource[];
  minutes: number;
  model: string;
  generatedAt: string;
}

export interface CriterionScore {
  criterionId: string;
  /** 0..1 */
  score: number;
  comment: string;
}

export interface GradeResult {
  /** 0..1 */
  overall: number;
  scores: CriterionScore[];
  strengths: string[];
  /** each fix quotes the learner's own text */
  fixes: { quote: string; suggestion: string }[];
  nextMove: string;
  /** mastery to record for the step, 0..1 */
  mastery: number;
}

export interface LessonAttempt {
  id: string;
  userId: string;
  stepId: string;
  lessonId: string;
  answer: string;
  grade: GradeResult | null;
  createdAt: string;
}

/** JSON column shapes (db schema). */
export type LessonSectionsJson = LessonSection[];
export type LessonRubricJson = RubricCriterion[];
export type LessonSourcesJson = LessonSource[];

// ---------- Curriculum proposals (curriculum-scout → supplier approves) ----------

export type ProposalStatus = "pending" | "approved" | "rejected";

export interface CurriculumProposal {
  id: string;
  fieldId: string;
  title: string;
  description: string;
  parentIds: string[];
  /** the feed items that justify it */
  feedItemIds: string[];
  whyNow: string;
  status: ProposalStatus;
  createdAt: string;
  decidedBy: string | null;
  decidedAt: string | null;
  /** the roadmap step created on approval */
  createdStepId: string | null;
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
