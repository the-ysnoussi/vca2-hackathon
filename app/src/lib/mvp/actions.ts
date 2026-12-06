"use server";
// The MVP's server actions (only under /mvp): sign-up with a first name, the quiz, the analysis, preparing a lesson.

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import type { ActionResult } from "@/components/session/types";
import type { FormState } from "@/components/shared/form-state";
import { AiUnavailableError } from "@/lib/ai";
import { requireAccess, SESSION_COOKIE } from "@/lib/auth";
import { GENERIC_ERROR } from "@/lib/auth/action-utils";
import { SESSION_TTL_SECONDS, signSession } from "@/lib/auth/session";
import { BASE_PATH } from "@/lib/base";
import { EngineError } from "@/lib/engine";
import { planLesson } from "@/lib/engine/lesson-v2";
import {
  analyseProfile,
  createMvpEmployee,
  FirstNameSchema,
  QuizAnswersSchema,
  saveQuiz,
  type ProfileAnalysis,
  type QuizAnswers,
} from "@/lib/engine/onboarding";
import { checkRateLimit } from "@/lib/rate-limit";
import type { Session } from "@/lib/types";

const AI_DOWN = "L’IA ne répond pas pour le moment. Réessaie dans une minute.";

function mvpOnly() {
  if (!BASE_PATH) throw new Error("MVP action outside the MVP");
}

async function clientKey(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
}

function failure(error: unknown): { ok: false; error: string } {
  if (error instanceof AiUnavailableError) {
    console.error("[mvp] ai unavailable", error);
    return { ok: false, error: AI_DOWN };
  }
  if (error instanceof EngineError) return { ok: false, error: "Cette étape n’est pas disponible. Recharge la page." };
  console.error("[mvp] action failed", error);
  return { ok: false, error: GENERIC_ERROR };
}

/** « Commencer »: creates a marketing employee at Halden & Rocher and opens their session. */
export async function startMvpAction(_prev: FormState, form: FormData): Promise<FormState> {
  mvpOnly();
  const name = FirstNameSchema.safeParse(form.get("firstName") ?? "");
  if (!name.success) return { status: "error", fieldErrors: { firstName: name.error.issues[0]?.message ?? "Prénom invalide." } };
  if (!checkRateLimit(`mvp-signup:${await clientKey()}`, 10, 10 * 60_000).allowed) {
    return { status: "error", message: "Trop de comptes créés d’ici. Réessaie dans quelques minutes." };
  }

  let user;
  try {
    user = await createMvpEmployee(name.data);
  } catch (error) {
    console.error("[mvp] sign-up failed", error);
    return { status: "error", message: GENERIC_ERROR };
  }
  const session: Session = {
    userId: user.id,
    access: user.access,
    companyId: user.companyId,
    exp: Date.now() + SESSION_TTL_SECONDS * 1000,
  };
  (await cookies()).set(SESSION_COOKIE, await signSession(session), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: BASE_PATH || "/",
    maxAge: SESSION_TTL_SECONDS,
  });
  redirect("/quiz");
}

export async function submitQuizAction(answers: QuizAnswers): Promise<ActionResult<null>> {
  mvpOnly();
  const session = await requireAccess(["employee"]);
  const parsed = QuizAnswersSchema.safeParse(answers);
  if (!parsed.success) return { ok: false, error: "Réponds aux questions pour continuer." };
  try {
    await saveQuiz(parsed.data, session);
    return { ok: true, value: null };
  } catch (error) {
    return failure(error);
  }
}

export async function analyseAction(): Promise<ActionResult<ProfileAnalysis>> {
  mvpOnly();
  const session = await requireAccess(["employee"]);
  if (!checkRateLimit(`mvp-ai:${session.userId}`, 6).allowed) return { ok: false, error: AI_DOWN };
  try {
    return { ok: true, value: await analyseProfile(session) };
  } catch (error) {
    return failure(error);
  }
}

/** Draws the lesson map of a skill ahead of time (the next training, prepared while the map is shown). */
export async function prepareLessonMvpAction(stepId: string): Promise<ActionResult<null>> {
  mvpOnly();
  const session = await requireAccess(["employee"]);
  if (typeof stepId !== "string" || !/^[\w-]{1,100}$/.test(stepId)) return { ok: false, error: GENERIC_ERROR };
  if (!checkRateLimit(`mvp-ai:${session.userId}`, 6).allowed) return { ok: false, error: AI_DOWN };
  try {
    await planLesson(stepId, session);
    return { ok: true, value: null };
  } catch (error) {
    return failure(error);
  }
}
