// placeholder: Lane A restyles
import type { EmployeeOverview } from "@/lib/types";
import { formatDate } from "../shared/labels";

export function EmployeeDetail({ overview }: { overview: EmployeeOverview }) {
  return (
    <article className="grid gap-4">
      <header>
        <h1 className="text-xl font-semibold">{overview.user.name}</h1>
        <p>
          {overview.role?.title ?? "Sans rôle"}
          {overview.field ? ` · ${overview.field.name}` : ""} · Niveau {overview.level}
        </p>
      </header>
      <p>
        {overview.doneCount} étapes terminées, {overview.inProgressCount} en cours, sur {overview.totalCount}. Dernière
        activité : {formatDate(overview.lastActivityAt)}.
      </p>
      <section>
        <h2 className="mb-2 font-semibold">Compétences</h2>
        {overview.skills.length === 0 ? (
          <p>Aucune compétence travaillée pour le moment.</p>
        ) : (
          <ul className="grid gap-1">
            {overview.skills.map((s) => (
              <li key={s.stepId}>
                {s.title} : {Math.round(s.mastery * 100)} %
              </li>
            ))}
          </ul>
        )}
      </section>
    </article>
  );
}
