import "server-only";
import { z } from "zod";
import type { Session } from "@/lib/types";

const CompanyParam = z.string().trim().min(1).max(100);

/**
 * The company an HR session may look at: always its own. Admins have no company, so they pick one with
 * `?company=<id>`; the id is only honoured for admins (and the engine re-checks nothing else is exposed).
 */
export function resolveCompanyId(session: Session, requested: string | string[] | undefined): string | null {
  if (session.companyId) return session.companyId;
  if (session.access !== "admin") return null;
  const parsed = CompanyParam.safeParse(requested);
  return parsed.success ? parsed.data : null;
}

/** Query string that keeps the admin's company choice across links ("" for HR). */
export function companyQuery(session: Session, companyId: string): string {
  return session.companyId ? "" : `?company=${encodeURIComponent(companyId)}`;
}
