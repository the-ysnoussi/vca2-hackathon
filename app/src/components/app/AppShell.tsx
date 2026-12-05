// placeholder: Lane A restyles
import type { EmployeeOverview } from "@/lib/types";
import { AreaHeader } from "../shared/AreaHeader";
import { AppTabs } from "./AppTabs";

export function EmployeeCard({ overview }: { overview: EmployeeOverview }) {
  return (
    <p aria-label="Ma carte de rôle" className="px-4 pt-3 text-sm text-[#5B6474]">
      <span className="font-semibold text-[#2D3442]">{overview.role?.card.title ?? overview.user.name}</span>
      {" · "}
      {overview.field ? `${overview.field.name} · ` : ""}Niveau {overview.level}
      {" · "}
      {overview.doneCount}/{overview.totalCount} étapes terminées
    </p>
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
