// The employee's space: shared header with the three tabs, then the page.
import { IS_MVP } from "@/lib/base";
import type { EmployeeOverview } from "@/lib/types";
import { AreaHeader } from "../shared/AreaHeader";
import styles from "./shell.module.css";

const ROMAN = ["I", "II", "III", "IV", "V"];

export function AppShell({
  overview,
  userName,
  children,
}: {
  overview: EmployeeOverview | null;
  userName: string;
  children: React.ReactNode;
}) {
  const meta = overview?.role ? `${IS_MVP ? overview.role.title : overview.role.card.title} · Niveau ${ROMAN[overview.level - 1] ?? overview.level}` : undefined;
  return (
    <div className={styles.shell}>
      <AreaHeader title="Espace compétences" userName={userName} meta={meta} homeHref="/app/fil" />
      <div className={styles.page}>{children}</div>
    </div>
  );
}
