"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { fieldErrorsFrom, guarded, text, texts } from "@/lib/auth/action-utils";
import { requireAccess } from "@/lib/auth";
import { submitSurvey } from "@/lib/engine";
import { SURVEY_QUESTIONS } from "@/lib/engine/survey";
import type { FormState } from "@/components/shared/form-state";
import type { SurveyAnswers } from "@/lib/types";
import { z } from "zod";

const REQUIRED = "Réponds à cette question pour continuer.";

/** Builds one zod schema per question from the survey definition, so options are checked server-side. */
function schemaFor(): z.ZodObject<Record<string, z.ZodType>> {
  const shape: Record<string, z.ZodType> = {};
  for (const q of SURVEY_QUESTIONS) {
    const values = (q.options ?? []).map((o) => o.value);
    switch (q.kind) {
      case "single":
        shape[q.id] = z.string(REQUIRED).refine((v) => values.includes(v), REQUIRED);
        break;
      case "multi":
        shape[q.id] = z
          .array(z.string())
          .min(q.required ? 1 : 0, REQUIRED)
          .refine((v) => v.every((x) => values.includes(x)), REQUIRED);
        break;
      case "scale":
        shape[q.id] = z.number(REQUIRED).int(REQUIRED).min(1, REQUIRED).max(q.scaleMax ?? 5, REQUIRED);
        break;
      case "text":
        shape[q.id] = z.string().trim().max(500, "500 caractères au maximum.");
        break;
    }
  }
  return z.object(shape);
}

function rawAnswers(form: FormData): Record<string, unknown> {
  const raw: Record<string, unknown> = {};
  for (const q of SURVEY_QUESTIONS) {
    if (q.kind === "multi") raw[q.id] = texts(form, q.id);
    else if (q.kind === "scale") {
      const v = text(form, q.id);
      raw[q.id] = v === "" ? undefined : Number(v);
    } else raw[q.id] = text(form, q.id) || (q.required ? undefined : "");
  }
  return raw;
}

export async function submitSurveyAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await requireAccess(["employee"]);
  const parsed = schemaFor().safeParse(rawAnswers(formData));
  if (!parsed.success) return fieldErrorsFrom(parsed.error);

  const answers: SurveyAnswers = {};
  for (const [id, value] of Object.entries(parsed.data)) {
    if (value !== "") answers[id] = value as string | string[] | number;
  }
  const result = await guarded(async () => {
    await submitSurvey(answers, session);
    return { status: "success" };
  });
  if (result.status === "error") return result;

  revalidatePath("/app", "layout");
  redirect("/app/fil");
}
