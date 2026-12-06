/** One AgentSpec per AgentId: model tier, token budget and system prompt fragments (shared rules first). */
import type { AgentId, AgentSpec } from "./types";
import { fragments as curriculumScout } from "./prompts/curriculum-scout";
import { fragments as feedEditor } from "./prompts/feed-editor";
import { fragments as grader } from "./prompts/grader";
import { fragments as lessonArchitect } from "./prompts/lesson-architect";
import { fragments as lessonPlanner } from "./prompts/lesson-planner";
import { fragments as profileAnalyst } from "./prompts/profile-analyst";
import { fragments as stationTeacher } from "./prompts/station-teacher";
import { shared } from "./prompts/shared";
import { fragments as tutor } from "./prompts/tutor";

// Budgets leave room for slower, wordier models (DeepSeek ran out at 4000 on the lesson map: « reply ended: length »).
export const AGENTS: Record<AgentId, AgentSpec> = {
  "feed-editor": { id: "feed-editor", tier: "fast", maxTokens: 1600, fragments: [shared, ...feedEditor] },
  "curriculum-scout": { id: "curriculum-scout", tier: "smart", maxTokens: 2500, fragments: [shared, ...curriculumScout] },
  "lesson-architect": { id: "lesson-architect", tier: "smart", maxTokens: 4000, fragments: [shared, ...lessonArchitect] },
  "lesson-planner": { id: "lesson-planner", tier: "fast", maxTokens: 8000, fragments: [shared, ...lessonPlanner] },
  "station-teacher": { id: "station-teacher", tier: "fast", maxTokens: 4000, fragments: [shared, ...stationTeacher] },
  "profile-analyst": { id: "profile-analyst", tier: "fast", maxTokens: 4000, fragments: [shared, ...profileAnalyst] },
  grader: { id: "grader", tier: "smart", maxTokens: 4000, fragments: [shared, ...grader] },
  tutor: { id: "tutor", tier: "smart", maxTokens: 2000, fragments: [shared, ...tutor] },
};

export function getAgentSpec(id: AgentId): AgentSpec {
  return AGENTS[id];
}
