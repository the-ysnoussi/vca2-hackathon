"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAccess } from "@/lib/auth";
import { IS_MVP } from "@/lib/base";
import { fieldErrorsFrom, guarded, text } from "@/lib/auth/action-utils";
import { setStepProgress } from "@/lib/engine";
import type { FormState } from "@/components/shared/form-state";

const ProgressSchema = z.object({
  stepId: z.string().trim().min(1).max(100),
  status: z.enum(["in_progress", "done"]),
});

export async function setStepProgressAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await requireAccess(["employee"]);
  const parsed = ProgressSchema.safeParse({ stepId: text(formData, "stepId"), status: text(formData, "status") });
  if (!parsed.success) return fieldErrorsFrom(parsed.error);
  // MVP: only the graded exercise marks a skill done (lib/engine/lessons.ts recordMastery)
  if (IS_MVP && parsed.data.status === "done") return { status: "error", message: "Ta compétence se valide avec l’exercice final de la leçon." };

  return guarded(async () => {
    await setStepProgress(parsed.data.stepId, parsed.data.status, session);
    revalidatePath("/app", "layout");
    revalidatePath("/rh", "layout");
    return {
      status: "success",
      message: parsed.data.status === "done" ? "Bravo, étape terminée." : "C'est noté, tu as commencé cette étape.",
    };
  });
}
