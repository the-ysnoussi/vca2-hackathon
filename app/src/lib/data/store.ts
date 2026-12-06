/**
 * Every read and write the app does, behind one interface.
 * Two implementations: db-store.ts (Postgres, B1) and mock-store.ts (in-memory seed data, B2).
 * The store reads and writes rows. Business rules (status, levels, unlocks, who may do what) live in lib/engine.
 * Scoping: any method taking a companyId must only return that company's rows.
 */
import type {
  Company,
  CurriculumProposal,
  FeedInteraction,
  LessonAttempt,
  LessonEvent,
  LessonMap,
  LessonPlan,
  StationTeaching,
  CompanyRole,
  CompanySetupInput,
  FeedItem,
  Field,
  Lesson,
  NewLessonInput,
  Progress,
  RoadmapStep,
  SurveyAnswers,
  SurveyResponse,
  TutorMessage,
  User,
} from "../types";

export interface NewFeedItemRow extends Omit<FeedItem, "id" | "publishedAt"> {
  id?: string;
  publishedAt?: string;
}

export interface NewRoadmapStepRow extends Omit<RoadmapStep, "id" | "createdAt"> {
  id?: string;
}

export interface DataStore {
  readonly kind: "db" | "mock";

  // Companies
  listCompanies(): Promise<Company[]>;
  getCompany(companyId: string): Promise<Company | null>;
  updateCompanySetup(input: CompanySetupInput): Promise<Company>;

  // Fields and roles
  listFields(): Promise<Field[]>;
  getField(fieldId: string): Promise<Field | null>;
  listRoles(companyId: string): Promise<CompanyRole[]>;
  getRole(roleId: string): Promise<CompanyRole | null>;

  // Users
  listUsers(): Promise<User[]>;
  listUsersByCompany(companyId: string): Promise<User[]>;
  getUser(userId: string): Promise<User | null>;
  /** The MVP's sign-up: one new employee per visitor. */
  createUser(user: Omit<User, "createdAt">): Promise<User>;

  // Survey
  getSurvey(userId: string): Promise<SurveyResponse | null>;
  saveSurvey(userId: string, answers: SurveyAnswers): Promise<SurveyResponse>;

  // Feed, newest first
  listFeed(fieldId: string, opts?: { limit?: number }): Promise<FeedItem[]>;
  getFeedItem(feedItemId: string): Promise<FeedItem | null>;
  /** Inserts the item, and the step first when given (one transaction); links item.stepId to the new step. */
  createFeedItem(item: NewFeedItemRow, newStep?: NewRoadmapStepRow | null): Promise<{ item: FeedItem; step: RoadmapStep | null }>;

  // Roadmap
  listSteps(fieldId: string): Promise<RoadmapStep[]>;
  getStep(stepId: string): Promise<RoadmapStep | null>;
  createStep(step: NewRoadmapStepRow): Promise<RoadmapStep>;
  /** Lessons of the given steps, ordered by position. */
  listLessons(stepIds: string[]): Promise<Lesson[]>;
  createLesson(input: NewLessonInput & { position?: number }): Promise<Lesson>;

  // Progress
  listProgress(userId: string): Promise<Progress[]>;
  listProgressForUsers(userIds: string[]): Promise<Progress[]>;
  upsertProgress(row: Progress): Promise<Progress>;

  // Tutor, oldest first
  listTutorMessages(userId: string, opts?: { limit?: number }): Promise<TutorMessage[]>;
  addTutorMessage(msg: Omit<TutorMessage, "id" | "createdAt">): Promise<TutorMessage>;

  // Feed interactions
  listFeedInteractions(userId: string): Promise<FeedInteraction[]>;
  /** Upserts; fields not in the patch keep their value (default false). */
  setFeedInteraction(userId: string, feedItemId: string, patch: { starred?: boolean; saved?: boolean }): Promise<FeedInteraction>;
  /** Stars per item, counting only the given users (the viewer's company). */
  countStars(feedItemIds: string[], userIds: string[]): Promise<Record<string, number>>;
  listFollowedSources(userId: string): Promise<string[]>;
  setSourceFollow(userId: string, sourceId: string, follow: boolean): Promise<void>;

  // Personal lessons and attempts
  getGeneratedLesson(userId: string, stepId: string): Promise<LessonPlan | null>;
  /** Insert or replace the (user, step) lesson. */
  saveGeneratedLesson(plan: LessonPlan): Promise<LessonPlan>;
  /** Newest first. */
  listAttempts(userId: string, stepId?: string): Promise<LessonAttempt[]>;
  addAttempt(attempt: Omit<LessonAttempt, "id" | "createdAt">): Promise<LessonAttempt>;

  // Lesson v2
  getLessonMap(userId: string, stepId: string): Promise<LessonMap | null>;
  /** Insert or replace the (user, step) map. */
  saveLessonMap(map: LessonMap): Promise<LessonMap>;
  getStationTeaching(userId: string, stepId: string, stationId: string, openingOptionId: string): Promise<StationTeaching | null>;
  saveStationTeaching(teaching: StationTeaching): Promise<StationTeaching>;
  /** Oldest first. */
  listLessonEvents(userId: string, stepId: string): Promise<LessonEvent[]>;
  addLessonEvent(event: Omit<LessonEvent, "id" | "createdAt">): Promise<LessonEvent>;
  /** Removes the map, teachings and events of (user, step): "recommencer la leçon" and demo replay. */
  resetLesson(userId: string, stepId: string): Promise<void>;

  // Curriculum proposals, newest first
  listProposals(opts?: { fieldId?: string; status?: CurriculumProposal["status"] }): Promise<CurriculumProposal[]>;
  getProposal(id: string): Promise<CurriculumProposal | null>;
  createProposal(
    p: Omit<CurriculumProposal, "id" | "createdAt" | "status" | "decidedBy" | "decidedAt" | "createdStepId">,
  ): Promise<CurriculumProposal>;
  updateProposal(
    id: string,
    patch: Partial<Pick<CurriculumProposal, "status" | "decidedBy" | "decidedAt" | "createdStepId">>,
  ): Promise<CurriculumProposal>;

  // Admin
  counts(): Promise<Record<"companies" | "users" | "feedItems" | "steps" | "lessons", number>>;
}
