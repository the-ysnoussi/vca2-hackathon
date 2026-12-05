"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { FormState } from "@/components/shared/form-state";
import { AiUnavailableError } from "@/lib/ai";
import { requireAccess } from "@/lib/auth";
import { fieldErrorsFrom, GENERIC_ERROR, guarded, text } from "@/lib/auth/action-utils";
import { decideProposal, runCurriculumScout } from "@/lib/engine/curriculum";

const idSchema = z.string().trim().min(1).max(100);
const AI_DOWN = "L'IA ne répond pas pour le moment. Réessaie dans une minute.";

export async function runScoutAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await requireAccess(["supplier"]);
  const parsed = z.object({ fieldId: idSchema }).safeParse({ fieldId: text(formData, "fieldId") });
  if (!parsed.success) return fieldErrorsFrom(parsed.error);

  return guarded(async () => {
    try {
      const created = await runCurriculumScout(parsed.data.fieldId, session);
      revalidatePath("/fournisseur/propositions");
      return {
        status: "success",
        message: created.length
          ? `${created.length} proposition${created.length > 1 ? "s" : ""} à valider.`
          : "Rien de neuf cette semaine : la carte couvre déjà ce que dit le fil.",
      };
    } catch (error) {
      if (error instanceof AiUnavailableError) return { status: "error", message: AI_DOWN };
      // The agent kept returning unusable JSON: calm message, details stay in the log.
      if (error instanceof Error && error.message.startsWith("Agent ")) {
        console.error("[scout]", error);
        return { status: "error", message: GENERIC_ERROR };
      }
      throw error;
    }
  });
}

const DecideSchema = z.object({ proposalId: idSchema, decision: z.enum(["approve", "reject"]) });

export async function decideProposalAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await requireAccess(["supplier"]);
  const parsed = DecideSchema.safeParse({ proposalId: text(formData, "proposalId"), decision: text(formData, "decision") });
  if (!parsed.success) return fieldErrorsFrom(parsed.error);

  return guarded(async () => {
    const { step } = await decideProposal(parsed.data.proposalId, parsed.data.decision, session);
    revalidatePath("/fournisseur/propositions");
    if (step) {
      revalidatePath("/app", "layout");
      revalidatePath("/fournisseur/carte");
    }
    return { status: "success", message: step ? "Publié : l'étape est sur la carte." : "Écartée." };
  });
}
