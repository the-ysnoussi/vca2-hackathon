/**
 * Demo auth. Session = signed httpOnly cookie `vca_session` (HMAC-SHA256, SESSION_SECRET). No passwords for the demo.
 * Server actions (signIn, signOut) live in ./actions.ts ("use server").
 */
import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getStore } from "../data";
import type { AccessLevel, Session } from "../types";
import { verifySession } from "./session";
import { SCOPE } from "@/lib/base";

export const SESSION_COOKIE = `vca_session${SCOPE}`;

/** Seeded user ids offered on the profile picker, in display order. Names come from the store. */
export const DEMO_PROFILE_IDS = [
  "user-nora", // employee, survey done (demo hero: Nora Nguyen)
  "user-laure", // employee, survey done (second demo persona: Laure Brunet, La Développeuse)
  "user-clement", // employee, no survey yet (shows onboarding)
  "user-clara", // hr, Halden & Rocher (Clara Perret)
  "user-malik", // supplier (FDE)
  "user-admin", // admin
] as const;

/** The verified session from the cookie, or null (missing, tampered, expired). */
export async function getSession(): Promise<Session | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return token ? verifySession(token) : null;
}

/**
 * Returns the session if its access level is in `levels` (admin always passes).
 * No session → redirect("/"). Wrong level → redirect(homePathFor(session)).
 */
export async function requireAccess(levels: AccessLevel[]): Promise<Session> {
  const session = await getSession();
  if (!session) redirect("/");
  if (session.access === "admin" || levels.includes(session.access)) return session;
  const hasSurvey =
    session.access === "employee" ? (await getStore().getSurvey(session.userId)) !== null : undefined;
  redirect(homePathFor(session.access, { hasSurvey }));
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

export interface DemoProfile {
  id: string;
  name: string;
  access: AccessLevel;
  /** card title of the user's role, or null (hr, supplier, admin) */
  roleTitle: string | null;
  companyName: string | null;
}

/** The profiles on the picker, read from the store so names live in one place (the seed). */
export async function getDemoProfiles(): Promise<DemoProfile[]> {
  const store = getStore();
  const profiles = await Promise.all(
    DEMO_PROFILE_IDS.map(async (id): Promise<DemoProfile | null> => {
      const user = await store.getUser(id);
      if (!user) return null;
      const [role, company] = await Promise.all([
        user.roleId ? store.getRole(user.roleId) : null,
        user.companyId ? store.getCompany(user.companyId) : null,
      ]);
      return {
        id: user.id,
        name: user.name,
        access: user.access,
        roleTitle: role?.title ?? null,
        companyName: company?.name ?? null,
      };
    }),
  );
  return profiles.filter((p): p is DemoProfile => p !== null);
}
