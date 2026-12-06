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

// Every agent gets the most an 8k-output model allows (DeepSeek V3.2: 8192), so no reply is cut off during the jury test
// (DeepSeek ran out at 4000 on the lesson map: « reply ended: length »). Lower them later if cost matters.
const MAX_TOKENS = 8192;

export const AGENTS: Record<AgentId, AgentSpec> = {
  "feed-editor": { id: "feed-editor", tier: "fast", maxTokens: MAX_TOKENS, fragments: [shared, ...feedEditor] },
  "curriculum-scout": { id: "curriculum-scout", tier: "smart", maxTokens: MAX_TOKENS, fragments: [shared, ...curriculumScout] },
  "lesson-architect": { id: "lesson-architect", tier: "smart", maxTokens: MAX_TOKENS, fragments: [shared, ...lessonArchitect] },
  "lesson-planner": { id: "lesson-planner", tier: "fast", maxTokens: MAX_TOKENS, fragments: [shared, ...lessonPlanner] },
  "station-teacher": { id: "station-teacher", tier: "fast", maxTokens: MAX_TOKENS, fragments: [shared, ...stationTeacher] },
  "profile-analyst": { id: "profile-analyst", tier: "fast", maxTokens: MAX_TOKENS, fragments: [shared, ...profileAnalyst] },
  grader: { id: "grader", tier: "smart", maxTokens: MAX_TOKENS, fragments: [shared, ...grader] },
  tutor: { id: "tutor", tier: "smart", maxTokens: MAX_TOKENS, fragments: [shared, ...tutor] },
};

export function getAgentSpec(id: AgentId): AgentSpec {
  return AGENTS[id];
}
