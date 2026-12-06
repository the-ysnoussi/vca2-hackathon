import 'server-only';
import { redirect } from 'next/navigation';
import type { MapStep } from '@/components/screens/Parcours';
import { requireAccess } from '@/lib/auth';
import { getStore } from '@/lib/data';
import { getRoadmapForUser } from '@/lib/engine';
import { getAnalysis, hasQuiz } from '@/lib/engine/onboarding';
import type { RoadmapNode } from '@/lib/types';

/** What every MVP flow page needs: the employee, their role title and their map from the database. */
export async function mvpEmployee() {
  const session = await requireAccess(['employee']);
  const store = getStore();
  const [user, roadmap] = await Promise.all([store.getUser(session.userId), getRoadmapForUser(session.userId)]);
  if (!user || !roadmap) redirect('/');
  const role = user.roleId ? await store.getRole(user.roleId) : null;
  return { session, user, job: role?.title ?? 'Chargé·e de marketing', nodes: roadmap.nodes };
}

export const toMapStep = (n: RoadmapNode): MapStep => ({ id: n.id, fieldId: n.fieldId, title: n.title, depth: n.depth, isNew: n.isNew });

/** Where an employee picks up the onboarding: quiz → analysis → their map. */
export async function resumePath(userId: string): Promise<string> {
  if (!(await hasQuiz(userId))) return '/quiz';
  return (await getAnalysis(userId)) ? '/parcours' : '/analyse';
}
