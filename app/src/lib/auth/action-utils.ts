import "server-only";
import type { ZodError } from "zod";
import type { FormState } from "../../components/shared/form-state";
import { EngineError } from "../engine";

const ENGINE_MESSAGES: Record<EngineError["code"], string> = {
  forbidden: "Tu n'as pas accès à cette action.",
  not_found: "Cet élément n'existe plus. Recharge la page et réessaie.",
  invalid: "Certaines informations ne sont pas valides. Vérifie le formulaire.",
  locked: "Cette étape n'est pas encore débloquée.",
};

export const GENERIC_ERROR = "Une erreur est survenue. Réessaie dans un instant.";

/** Runs a server action body and turns any failure into a calm French message (details stay in the server log). */
export async function guarded(work: () => Promise<FormState>): Promise<FormState> {
  try {
    return await work();
  } catch (error) {
    if (error instanceof EngineError) {
      return { status: "error", message: ENGINE_MESSAGES[error.code] };
    }
    console.error("[action]", error);
    return { status: "error", message: GENERIC_ERROR };
  }
}

/** First message per top-level field name. */
export function fieldErrorsFrom(error: ZodError): FormState {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!(key in fieldErrors)) fieldErrors[key] = issue.message;
  }
  return { status: "error", message: "Vérifie les champs signalés.", fieldErrors };
}

/** Text of a FormData entry, or "" when missing or a file. */
export function text(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
}

export function texts(form: FormData, name: string): string[] {
  return form.getAll(name).filter((v): v is string => typeof v === "string");
}

/** "a, b\nc" → ["a","b","c"] */
export function splitList(raw: string): string[] {
  return raw
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);
}
