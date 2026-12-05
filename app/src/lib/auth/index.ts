/**
 * Demo auth (wave 0 signatures). B3 implements the bodies.
 * Session = signed httpOnly cookie `vca_session` (HMAC-SHA256, SESSION_SECRET). No passwords for the demo.
 * Server actions (signIn, signOut) live in ./actions.ts ("use server").
 */
import "server-only";
import type { AccessLevel, Session } from "../types";

export const SESSION_COOKIE = "vca_session";

/** Seeded user ids offered on the profile picker, in display order. Names come from the store. */
export const DEMO_PROFILE_IDS = [
  "user-ines", // employee, survey done (demo)
  "user-hugo", // employee, no survey yet (shows onboarding)
  "user-claire", // hr, Halden & Rocher
  "user-malik", // supplier (FDE)
  "user-admin", // admin
] as const;

/** The verified session from the cookie, or null (missing, tampered, expired). */
export async function getSession(): Promise<Session | null> {
  throw new Error("not implemented: B3 (getSession)");
}

/**
 * Returns the session if its access level is in `levels` (admin always passes).
 * No session → redirect("/"). Wrong level → redirect(homePathFor(session)).
 */
export async function requireAccess(levels: AccessLevel[]): Promise<Session> {
  void levels;
  throw new Error("not implemented: B3 (requireAccess)");
}

/** Where a user lands after sign-in. Employees without a survey go to /onboarding. */
export function homePathFor(access: AccessLevel, opts?: { hasSurvey?: boolean }): string {
  switch (access) {
    case "employee":
      return opts?.hasSurvey === false ? "/onboarding" : "/app/fil";
    case "hr":
      return "/rh";
    case "supplier":
      return "/fournisseur";
    case "admin":
      return "/admin";
  }
}
