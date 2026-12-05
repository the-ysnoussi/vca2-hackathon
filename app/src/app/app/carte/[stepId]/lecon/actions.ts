"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionResult } from "@/components/session/types";
import type { FormState } from "@/components/shared/form-state";
import { AiUnavailableError } from "@/lib/ai";
import { requireAccess } from "@/lib/auth";
import { fieldErrorsFrom, guarded, text, GENERIC_ERROR } from "@/lib/auth/action-utils";
import { EngineError } from "@/lib/engine";
import { answerCheck, answerOpening, planLesson, recordWork, resetMyLesson, submitFinal } from "@/lib/engine/lesson-v2";
import type { LessonAttempt, StationTeaching } from "@/lib/types";

const AI_DOWN = "L'IA ne répond pas pour le moment. Réessaie dans une minute : ton travail n'est pas perdu.";

const ENGINE_TEXT: Record<EngineError["code"], string> = {
  forbidden: "Tu n'as pas accès à cette leçon.",
  not_found: "Cet élément n'existe plus. Recharge la page et réessaie.",
  invalid: "Cette action n'est pas possible à ce stade de la leçon. Recharge la page.",
  locked: "Termine d'abord les étapes précédentes pour débloquer cette leçon.",
};

const Id = z.string().trim().min(1).max(100);
const Selection = z.array(Id).max(60);
const FinalAnswer = z
  .string()
  .trim()
  .min(20, "Écris au moins quelques lignes (20 caractères).")
  .max(4000, "C'est trop long : 4000 caractères maximum.");

function toMessage(error: unknown): string {
  if (error instanceof AiUnavailableError) {
    console.error("[lesson] ai unavailable", error);
    return AI_DOWN;
  }
  if (error instanceof EngineError) return ENGINE_TEXT[error.code];
  console.error("[lesson] action failed", error);
  return GENERIC_ERROR;
}

/** Shared shape of every session action: session, validation, engine call, revalidation, French error. */
async function run<T>(stepId: string, work: (session: Awaited<ReturnType<typeof requireAccess>>) => Promise<T>): Promise<ActionResult<T>> {
  const session = await requireAccess(["employee"]);
  const id = Id.safeParse(stepId);
  if (!id.success) return { ok: false, error: ENGINE_TEXT.invalid };
  try {
    const value = await work(session);
    revalidatePath(`/app/carte/${id.data}/lecon`);
    return { ok: true, value };
  } catch (error) {
    return { ok: false, error: toMessage(error) };
  }
}

export async function answerOpeningAction(stepId: string, stationId: string, optionId: string): Promise<ActionResult<StationTeaching>> {
  const ids = z.tuple([Id, Id]).safeParse([stationId, optionId]);
  if (!ids.success) return { ok: false, error: ENGINE_TEXT.invalid };
  return run(stepId, (session) => answerOpening(stepId, ids.data[0], ids.data[1], session));
}

export async function recordWorkAction(
  stepId: string,
  stationId: string,
  selection: string[],
): Promise<ActionResult<{ correct: boolean; detail: string }>> {
  const parsed = z.tuple([Id, Selection]).safeParse([stationId, selection]);
  if (!parsed.success) return { ok: false, error: ENGINE_TEXT.invalid };
  return run(stepId, (session) => recordWork(stepId, parsed.data[0], { selection: parsed.data[1] }, session));
}

export async function answerCheckAction(
  stepId: string,
  stationId: string,
  optionId: string,
): Promise<ActionResult<{ passed: boolean; explanation: string; repair: string | null }>> {
  const ids = z.tuple([Id, Id]).safeParse([stationId, optionId]);
  if (!ids.success) return { ok: false, error: ENGINE_TEXT.invalid };
  return run(stepId, (session) => answerCheck(stepId, ids.data[0], ids.data[1], session));
}

export async function submitFinalAction(stepId: string, answer: string): Promise<ActionResult<LessonAttempt>> {
  const parsed = FinalAnswer.safeParse(answer);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? ENGINE_TEXT.invalid };
  const result = await run(stepId, (session) => submitFinal(stepId, parsed.data, session));
  if (result.ok) {
    revalidatePath("/app", "layout");
    revalidatePath("/rh", "layout");
  }
  return result;
}

export async function resetAction(stepId: string): Promise<ActionResult<null>> {
  return run(stepId, async (session) => {
    await resetMyLesson(stepId, session);
    return null;
  });
}

const PrepareSchema = z.object({ stepId: Id, regenerate: z.enum(["1", ""]).default("") });

/** « Préparer ma leçon »: draws the lesson map (20 to 40 s) for the page's form. */
export async function prepareLessonAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await requireAccess(["employee"]);
  const parsed = PrepareSchema.safeParse({ stepId: text(formData, "stepId"), regenerate: text(formData, "regenerate") });
  if (!parsed.success) return fieldErrorsFrom(parsed.error);
  const { stepId } = parsed.data;

  return guarded(async () => {
    try {
      await planLesson(stepId, session);
    } catch (error) {
      if (error instanceof AiUnavailableError) {
        console.error("[lesson] ai unavailable", error);
        return { status: "error", message: AI_DOWN };
      }
      throw error;
    }
    revalidatePath(`/app/carte/${stepId}/lecon`);
    return { status: "success", message: "La carte de ta leçon est prête." };
  });
}
