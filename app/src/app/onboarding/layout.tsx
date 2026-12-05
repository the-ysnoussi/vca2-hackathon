import { Suspense } from "react";
import { AreaHeader } from "@/components/shared/AreaHeader";
import { requireAccess } from "@/lib/auth";
import { getStore } from "@/lib/data";

async function OnboardingGuard({ children }: { children: React.ReactNode }) {
  const session = await requireAccess(["employee"]);
  const user = await getStore().getUser(session.userId);
  return (
    <div>
      <AreaHeader title="Bienvenue" userName={user?.name} />
      {children}
    </div>
  );
}

export default function OnboardingLayout({ children }: LayoutProps<"/onboarding">) {
  return (
    <Suspense fallback={<p className="p-6" role="status">Chargement…</p>}>
      <OnboardingGuard>{children}</OnboardingGuard>
    </Suspense>
  );
}
