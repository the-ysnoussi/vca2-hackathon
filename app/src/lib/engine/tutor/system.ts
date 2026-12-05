import "server-only";
import { composeSystemPrompt } from "../../agents/run";
import type { RoadmapNode, Session, TutorContext } from "../../types";
import { buildLearnerContext } from "../context";
import { getLessonSession } from "../lesson-v2";
import { getLesson } from "../lessons";
import { activeLessonSection, activeStationSection, compactLearnerContext } from "./prompt";

const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** The step the question is about: one whose title is named in the message, else the one in progress. */
export function stepInQuestion(message: string, nodes: RoadmapNode[]): RoadmapNode | undefined {
  const text = ` ${normalize(message)} `;
  const named = nodes.find((n) => n.status !== "locked" && text.includes(` ${normalize(n.title)} `));
  return named ?? nodes.find((n) => n.status === "in_progress");
}

async function activeLessonText(session: Session, message: string, ctx: TutorContext): Promise<string | null> {
  const step = stepInQuestion(message, ctx.roadmap.nodes);
  if (!step) return null;
  try {
    const plan = await getLesson(step.id, session);
    return plan ? activeLessonSection(plan, step.title) : null;
  } catch (error) {
    console.error("[tutor] active lesson unavailable", error);
    return null;
  }
}

export interface LessonRef {
  stepId?: string;
  stationId?: string;
}

/** The lesson v2 the learner is working in (when the client says so and a map exists), else null. */
async function activeStationText(session: Session, ref: LessonRef | undefined): Promise<string | null> {
  if (!ref?.stepId) return null;
  try {
    const view = await getLessonSession(ref.stepId, session);
    if (!view) return null;
    const stationId = ref.stationId && view.map.stations.some((s) => s.id === ref.stationId) ? ref.stationId : view.currentStationId;
    return activeStationSection(view.map, stationId, stationId ? (view.teachings[stationId] ?? null) : null);
  } catch (error) {
    console.error("[tutor] active station unavailable", error);
    return null;
  }
}

/**
 * The tutor's full system prompt: fragments (lib/agents/prompts/tutor.ts) + the learner context for this question
 * + the active lesson when the learner has one. If the full context builder fails, a compact context keeps the tutor useful.
 */
export async function buildTutorSystem(session: Session, message: string, ctx: TutorContext, lessonRef?: LessonRef): Promise<string> {
  const learner = await buildLearnerContext(session.userId, { query: message }).catch((error) => {
    console.error("[tutor] learner context unavailable, using compact context", error);
    return null;
  });
  const station = await activeStationText(session, lessonRef);
  // A lesson v2 session is the active lesson; the v1 lesson text only serves questions asked outside one.
  const lesson = station ?? (await activeLessonText(session, message, ctx));
  return composeSystemPrompt("tutor", [learner?.text ?? compactLearnerContext(ctx), lesson].filter(Boolean).join("\n\n"));
}
