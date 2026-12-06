/**
 * Props contract between /app/carte/[stepId]/lecon (D3: data + server actions) and the lesson session UI (D2).
 * Layout: tutor on the left, the stage in the centre, « Voir la carte » opens the lesson map drawer.
 */
import type { LessonAttempt, LessonSessionView, StationTeaching } from "@/lib/types";

export type ActionResult<T> = { ok: true; value: T } | { ok: false; error: string };

export interface SessionActions {
  answerOpening: (stationId: string, optionId: string) => Promise<ActionResult<StationTeaching>>;
  recordWork: (stationId: string, selection: string[]) => Promise<ActionResult<{ correct: boolean; detail: string }>>;
  answerCheck: (
    stationId: string,
    optionId: string,
  ) => Promise<ActionResult<{ passed: boolean; explanation: string; repair: string | null }>>;
  submitFinal: (answer: string) => Promise<ActionResult<LessonAttempt>>;
  reset: () => Promise<ActionResult<null>>;
}

export interface LessonSessionProps {
  view: LessonSessionView;
  /** for the header and the tutor */
  learnerFirstName: string;
  stepTitle: string;
  /** painted object of the skill (app/public), from components/lesson/art.ts */
  artSrc: string;
  actions: SessionActions;
  /** the tutor box inside the lesson posts { message, stepId, stationId } here and reads a text stream */
  tutorEndpoint: string;
  stepId: string;
}
