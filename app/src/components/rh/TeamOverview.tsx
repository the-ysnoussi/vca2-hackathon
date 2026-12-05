// placeholder: Lane A restyles
import Link from "next/link";
import type { HrTeamView } from "@/lib/types";
import { formatDate } from "../shared/labels";

export function TeamOverview({ view, companyQuery }: { view: HrTeamView; companyQuery: string }) {
  return (
    <div className="grid gap-8">
      <h1 className="text-xl font-semibold">{view.company.name}</h1>
      <section>
        <h2 className="mb-2 font-semibold">L&apos;équipe</h2>
        {view.employees.length === 0 ? (
          <p>Aucun employé dans cette entreprise pour le moment.</p>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr>
                <th scope="col">Nom</th>
                <th scope="col">Rôle</th>
                <th scope="col">Niveau</th>
                <th scope="col">Étapes</th>
                <th scope="col">Dernière activité</th>
              </tr>
            </thead>
            <tbody>
              {view.employees.map((e) => (
                <tr key={e.user.id}>
                  <td>
                    <Link href={`/rh/employes/${encodeURIComponent(e.user.id)}${companyQuery}`} className="underline">
                      {e.user.name}
                    </Link>
                  </td>
                  <td>{e.role?.title ?? "—"}</td>
                  <td>{e.level}</td>
                  <td>
                    {e.doneCount}/{e.totalCount}
                  </td>
                  <td>{formatDate(e.lastActivityAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      <section>
        <h2 className="mb-2 font-semibold">Là où l&apos;équipe peut progresser</h2>
        {view.gaps.length === 0 ? (
          <p>Aucun écart à signaler pour le moment.</p>
        ) : (
          <ul className="grid gap-2">
            {view.gaps.map((g) => (
              <li key={g.step.id}>
                <strong>{g.step.title}</strong> : terminée par {Math.round(g.completionRate * 100)} % des personnes concernées (
                {g.employeesConcerned})
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
