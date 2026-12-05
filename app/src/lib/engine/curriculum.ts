/**
 * Curriculum proposals (contract, wave 2.2 signatures). C6 implements it.
 * curriculum-scout reads the field's recent feed + roadmap + company objectives and proposes new steps;
 * a supplier (or admin) approves (→ a real roadmap step, available now) or rejects.
 */
import "server-only";
import type { CurriculumProposal, RoadmapStep, Session } from "../types";

/** supplier | admin. Runs the agent and stores 0–3 pending proposals. */
export async function runCurriculumScout(fieldId: string, actor: Session): Promise<CurriculumProposal[]> {
  void fieldId;
  void actor;
  throw new Error("not implemented: C6 (runCurriculumScout)");
}

/** supplier | admin */
export async function listProposals(
  actor: Session,
  opts?: { fieldId?: string; status?: CurriculumProposal["status"] },
): Promise<CurriculumProposal[]> {
  void actor;
  void opts;
  throw new Error("not implemented: C6 (listProposals)");
}

/** supplier | admin. Approving creates the step (with optional edits) and links the proposal to it. */
export async function decideProposal(
  proposalId: string,
  decision: "approve" | "reject",
  actor: Session,
  edits?: { title?: string; description?: string; parentIds?: string[] },
): Promise<{ proposal: CurriculumProposal; step: RoadmapStep | null }> {
  void proposalId;
  void decision;
  void actor;
  void edits;
  throw new Error("not implemented: C6 (decideProposal)");
}
