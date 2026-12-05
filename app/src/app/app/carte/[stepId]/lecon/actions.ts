"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { FormState } from "@/components/shared/form-state";
import { AiUnavailableError } from "@/lib/ai";
import { requireAccess } from "@/lib/auth";
import { fieldErrorsFrom, guarded, text } from "@/lib/auth/action-utils";
import { generateLesson, submitExercise } from "@/lib/engine/lessons";

const AI_DOWN = "L'IA ne répond pas pour le moment. Réessaie dans une minute : ton travail n'est pas perdu.";

const PrepareSchema = z.object({
  stepId: z.string().trim().min(1).max(100),
  regenerate: z.enum(["1", ""]).default(""),
  forUserId: z.string().trim().max(100).default(""),
});

const SubmitSchema = z.object({
  stepId: z.string().trim().min(1).max(100),
  answer: z.string().trim().min(20, "Écris au moins quelques lignes (20 caractères).").max(4000, "C'est trop long : 4000 caractères maximum."),
});

/** AI failures get their own calm French message; everything else goes through the shared mapping. */
async function withAiGuard(work: () => Promise<FormState>): Promise<FormState> {
  return guarded(async () => {
    try {
      return await work();
    } catch (error) {
      if (error instanceof AiUnavailableError) {
        console.error("[lesson] ai unavailable", error);
        return { status: "error", message: AI_DOWN };
      }
      throw error;
    }
  });
}

export async function prepareLessonAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await requireAccess(["employee"]);
  const parsed = PrepareSchema.safeParse({
    stepId: text(formData, "stepId"),
    regenerate: text(formData, "regenerate"),
    forUserId: text(formData, "forUserId"),
  });
  if (!parsed.success) return fieldErrorsFrom(parsed.error);
  const { stepId, regenerate, forUserId } = parsed.data;

  return withAiGuard(async () => {
    await generateLesson(stepId, session, { regenerate: regenerate === "1", forUserId: forUserId || undefined });
    revalidatePath(`/app/carte/${stepId}/lecon`);
    return { status: "success", message: "Ta leçon est prête." };
  });
}

export async function submitExerciseAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await requireAccess(["employee"]);
  const parsed = SubmitSchema.safeParse({ stepId: text(formData, "stepId"), answer: text(formData, "answer") });
  if (!parsed.success) return fieldErrorsFrom(parsed.error);

  return withAiGuard(async () => {
    await submitExercise(parsed.data.stepId, parsed.data.answer, session);
    revalidatePath(`/app/carte/${parsed.data.stepId}/lecon`);
    revalidatePath("/app", "layout");
    revalidatePath("/rh", "layout");
    return { status: "success", message: "Ton exercice est corrigé." };
  });
}
