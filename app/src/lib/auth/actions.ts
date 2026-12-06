"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getStore } from "../data";
import type { Session } from "../types";
import { DEMO_PROFILE_IDS, SESSION_COOKIE, homePathFor } from "./index";
import { SESSION_TTL_SECONDS, signSession } from "./session";
import { BASE_PATH } from "@/lib/base";

const UserIdSchema = z.enum(DEMO_PROFILE_IDS);

/** Where an employee may land straight after sign-in (e.g. the first lesson at the end of the onboarding). */
const NextSchema = z.string().regex(/^\/app\/[\w\-/]*$/);

/** Demo sign-in: the access level always comes from the store, never from the client. */
export async function signIn(userId: string): Promise<void> {
  return signInTo(userId);
}

/** Same, landing an employee on a given page of their space (the first lesson at the end of the onboarding). */
export async function signInTo(userId: string, next?: string): Promise<void> {
  const parsed = UserIdSchema.safeParse(userId);
  if (!parsed.success) redirect("/");
  const store = getStore();
  const user = await store.getUser(parsed.data);
  if (!user) redirect("/");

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

  const target = user.access === "employee" ? NextSchema.safeParse(next) : null;
  if (target?.success) redirect(target.data);
  const hasSurvey = user.access === "employee" ? (await store.getSurvey(user.id)) !== null : undefined;
  redirect(homePathFor(user.access, { hasSurvey }));
}

export async function signOut(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/");
}
