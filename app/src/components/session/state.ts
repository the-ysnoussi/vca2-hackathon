import type { LessonStation, StationStatus } from "@/lib/types";

export type Phase = "opening" | "preparing" | "work" | "check" | "passed";

export interface WorkOutcome {
  selection: string[];
  /** null when the work was done in an earlier visit and only its completion is known */
  correct: boolean | null;
  detail: string | null;
}

export interface CheckOutcome {
  optionId: string;
  passed: boolean;
  explanation: string;
  repair: string | null;
}

export interface ChatLine {
  id: string;
  role: "user" | "assistant";
  content: string;
}

export interface SessionError {
  scope: "opening" | "work" | "check" | "final" | "reset";
  message: string;
  retry: () => void;
}

export const GENERIC_ERROR = "Une erreur est survenue. Réessaie dans un instant.";

export const KIND_LABEL: Record<LessonStation["kind"], string> = {
  foundation: "Fondation",
  station: "Station",
  goal: "Objectif",
};

export const NEXT_STATION = (
  stations: LessonStation[],
  passed: ReadonlySet<string>,
): LessonStation | null => stations.find((s) => !passed.has(s.id) && s.requires.every((r) => passed.has(r))) ?? null;

export const statusFor = (id: string, passed: ReadonlySet<string>, currentId: string | null): StationStatus =>
  passed.has(id) ? "passed" : id === currentId ? "current" : "upcoming";
