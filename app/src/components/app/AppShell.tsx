// placeholder: Lane A restyles
import type { EmployeeOverview } from "@/lib/types";
import { AreaHeader } from "../shared/AreaHeader";
import { AppTabs } from "./AppTabs";

export function EmployeeCard({ overview }: { overview: EmployeeOverview }) {
  return (
    <aside aria-label="Ma carte de rôle" className="m-4 rounded border p-4">
      <p className="font-semibold">{overview.role?.card.title ?? overview.user.name}</p>
      <p className="text-sm">
        {overview.field ? `${overview.field.name} · ` : ""}Niveau {overview.level}
        {" · "}
        {overview.doneCount}/{overview.totalCount} étapes terminées
      </p>
    </aside>
  );
}

export function AppShell({
  overview,
  userName,
  children,
}: {
  overview: EmployeeOverview | null;
  userName: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <AreaHeader title="Espace employé" userName={userName} />
      {overview ? <EmployeeCard overview={overview} /> : null}
      <AppTabs />
      <div className="p-4">{children}</div>
    </div>
  );
}
