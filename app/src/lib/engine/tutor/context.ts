import "server-only";
import { getStore } from "../../data";
import type { TutorContext } from "../../types";
import { getEmployeeOverview, getFeedForUser, getRoadmapForUser } from "../index";

const FEED_LIMIT = 5;

/** Assembles everything the tutor knows. Null when the user has no company, role or field yet (nothing to tutor on). */
export async function loadTutorContext(userId: string): Promise<TutorContext | null> {
  const store = getStore();
  const [overview, roadmap, latestFeed, survey] = await Promise.all([
    getEmployeeOverview(userId),
    getRoadmapForUser(userId),
    getFeedForUser(userId, { limit: FEED_LIMIT }),
    store.getSurvey(userId),
  ]);
  if (!overview || !overview.role || !overview.field || !roadmap || !overview.user.companyId) return null;
  const company = await store.getCompany(overview.user.companyId);
  if (!company) return null;

  return {
    company,
    role: overview.role,
    field: overview.field,
    user: overview.user,
    survey,
    overview,
    roadmap,
    latestFeed,
  };
}
