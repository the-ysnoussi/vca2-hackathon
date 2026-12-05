import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/app/AppShell";
import { requireAccess } from "@/lib/auth";
import { getStore } from "@/lib/data";
import { getEmployeeOverview } from "@/lib/engine";

async function AppGuard({ children }: { children: React.ReactNode }) {
  const session = await requireAccess(["employee"]);
  const [overview, user] = await Promise.all([getEmployeeOverview(session.userId), getStore().getUser(session.userId)]);
  // Employees without a survey start with onboarding (admin can look around freely).
  if (session.access === "employee" && overview && !overview.hasSurvey) redirect("/onboarding");
  return (
    <AppShell overview={overview} userName={user?.name ?? ""}>
      {children}
    </AppShell>
  );
}

export default function AppLayout({ children }: LayoutProps<"/app">) {
  return (
    <Suspense fallback={<p className="p-6" role="status">Chargement…</p>}>
      <AppGuard>{children}</AppGuard>
    </Suspense>
  );
}
