/**
 * The engine's public API (wave 0 signatures). B5 replaces the bodies; the signatures are the contract
 * that pages (B3), the tutor (B4) and the API routes call. Server-only.
 *
 * Access rules live here: every write takes the actor's Session and checks it (admin passes everything).
 */
import "server-only";
import type {
  Company,
  CompanySetupInput,
  EmployeeOverview,
  FeedItem,
  HrTeamView,
  Lesson,
  NewFeedItemInput,
  NewLessonInput,
  NewRoadmapStepInput,
  Roadmap,
  RoadmapNode,
  RoadmapStep,
  Session,
  SurveyAnswers,
  SurveyResponse,
} from "../types";

export type EngineErrorCode = "forbidden" | "not_found" | "invalid" | "locked";

/** Typed failure; pages and routes map it to a French message (never leak `message` raw to users). */
export class EngineError extends Error {
  constructor(
    public readonly code: EngineErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "EngineError";
  }
}

const todo = (what: string): never => {
  throw new Error(`not implemented: B5 (${what})`);
};

// ---------- Reads ----------

/** The feed of the user's field, newest first. Empty array when the user has no role. */
export async function getFeedForUser(userId: string, opts?: { limit?: number }): Promise<FeedItem[]> {
  void userId;
  void opts;
  return todo("getFeedForUser");
}

/** The user's roadmap with computed statuses, null when the user has no role/field. */
export async function getRoadmapForUser(userId: string): Promise<Roadmap | null> {
  void userId;
  return todo("getRoadmapForUser");
}

export async function getEmployeeOverview(userId: string): Promise<EmployeeOverview | null> {
  void userId;
  return todo("getEmployeeOverview");
}

/** HR view of one company. Callers must check the session may see this company. */
export async function getHrTeamView(companyId: string): Promise<HrTeamView | null> {
  void companyId;
  return todo("getHrTeamView");
}

// ---------- Writes (each checks the actor) ----------

/** supplier | admin. Optionally creates a linked roadmap step in the same write. */
export async function publishFeedItem(
  input: NewFeedItemInput,
  actor: Session,
): Promise<{ item: FeedItem; step: RoadmapStep | null }> {
  void input;
  void actor;
  return todo("publishFeedItem");
}

/** supplier | admin */
export async function addRoadmapStep(input: NewRoadmapStepInput, actor: Session): Promise<RoadmapStep> {
  void input;
  void actor;
  return todo("addRoadmapStep");
}

/** supplier | admin */
export async function addLesson(input: NewLessonInput, actor: Session): Promise<Lesson> {
  void input;
  void actor;
  return todo("addLesson");
}

/** supplier | admin */
export async function saveCompanySetup(input: CompanySetupInput, actor: Session): Promise<Company> {
  void input;
  void actor;
  return todo("saveCompanySetup");
}

/** employee, for themselves */
export async function submitSurvey(answers: SurveyAnswers, actor: Session): Promise<SurveyResponse> {
  void answers;
  void actor;
  return todo("submitSurvey");
}

/** employee, for themselves, on a step of their own field that is available or in progress. Returns the updated node. */
export async function setStepProgress(
  stepId: string,
  status: "in_progress" | "done",
  actor: Session,
): Promise<RoadmapNode> {
  void stepId;
  void status;
  void actor;
  return todo("setStepProgress");
}
