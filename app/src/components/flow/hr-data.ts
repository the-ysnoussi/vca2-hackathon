import progress from "@/data/mock/progress.json";
import roles from "@/data/mock/roles.json";
import steps from "@/data/mock/steps.json";
import users from "@/data/mock/users.json";
import { FIELD_OF } from "./assessment";

/** One employee as HR sees them: where they are in their path. */
export type HrPerson = {
  id: string;
  name: string;
  title: string;
  done: number;
  total: number;
  /** the course in progress, if any */
  current: string | null;
  /** last activity, ISO */
  last: string | null;
};
/** One role of the deck (marketing, dev…) with the people of the firm in it. */
export type HrRole = { roleId: string; people: HrPerson[] };

type U = { id: string; name: string; access: string; roleId?: string | null };
type R = { id: string; fieldId: string; title: string };
type S = { id: string; fieldId: string; title: string };
type P = { userId: string; stepId: string; status: string; startedAt?: string; completedAt?: string };

/** Job titles in the person's gender (the data only has the inclusive or feminine form). */
const TITLE: Record<string, { F: string; H: string }> = {
  'role-marketing_head': { F: 'Responsable marketing', H: 'Responsable marketing' },
  'role-marketing': { F: 'Chargée de marketing', H: 'Chargé de marketing' },
  'role-marketing_intern': { F: 'Alternante marketing', H: 'Alternant marketing' },
  'role-consultant': { F: 'Consultante', H: 'Consultant' },
  'role-bd': { F: 'Business developer', H: 'Business developer' },
  'role-dev': { F: 'Développeuse', H: 'Développeur' },
  'role-pmo': { F: 'Cheffe de projet', H: 'Chef de projet' },
};
/** The demo dataset's men (everyone else is a woman). */
const MEN = new Set(['user-valentin', 'user-victor', 'user-mathis', 'user-clement', 'user-oscar', 'user-ilyes']);

const roleById = new Map((roles as R[]).map((r) => [r.id, r]));
const stepById = new Map((steps as S[]).map((s) => [s.id, s]));
const totalByField = new Map<string, number>();
for (const s of steps as S[]) totalByField.set(s.fieldId, (totalByField.get(s.fieldId) ?? 0) + 1);
const deckRoleOf = Object.fromEntries(Object.entries(FIELD_OF).map(([deck, field]) => [field, deck]));

/** The firm's people in training, grouped by the deck's roles (the HR home). Mock data, like the skill map. */
export const HR_ROLES: HrRole[] = (() => {
  const byRole = new Map<string, HrPerson[]>();
  for (const u of users as U[]) {
    const role = u.access === "employee" && u.roleId ? roleById.get(u.roleId) : undefined;
    if (!role) continue;
    const mine = (progress as P[]).filter((p) => p.userId === u.id && stepById.get(p.stepId)?.fieldId === role.fieldId);
    const done = mine.filter((p) => p.status === "done").length;
    const current = mine.find((p) => p.status === "in_progress");
    const dates = mine.flatMap((p) => [p.completedAt, p.startedAt]).filter((d): d is string => !!d).sort();
    const person: HrPerson = {
      id: u.id,
      name: u.name,
      title: TITLE[role.id]?.[MEN.has(u.id) ? 'H' : 'F'] ?? role.title,
      done,
      total: totalByField.get(role.fieldId) ?? 0,
      current: current ? (stepById.get(current.stepId)?.title ?? null) : null,
      last: dates.at(-1) ?? null,
    };
    const deck = deckRoleOf[role.fieldId];
    if (!deck) continue;
    byRole.set(deck, [...(byRole.get(deck) ?? []), person]);
  }
  return Object.keys(FIELD_OF).map((roleId) => ({
    roleId,
    people: (byRole.get(roleId) ?? []).sort((a, b) => b.done / (b.total || 1) - a.done / (a.total || 1)),
  }));
})();
