// The employee's space: shared header with the three tabs, then the page.
import type { EmployeeOverview } from "@/lib/types";
import { AreaHeader } from "../shared/AreaHeader";
import { AppTabs } from "./AppTabs";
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
  const meta = overview?.role ? `${overview.role.card.title} · Niveau ${ROMAN[overview.level - 1] ?? overview.level}` : undefined;
  return (
    <div className={styles.shell}>
      <AreaHeader title="Espace compétences" userName={userName} meta={meta} homeHref="/app/fil" nav={<AppTabs />} />
      <div className={styles.page}>{children}</div>
    </div>
  );
}
