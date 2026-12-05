import { Suspense } from "react";
import { AreaHeader } from "@/components/shared/AreaHeader";
import { requireAccess } from "@/lib/auth";
import { getStore } from "@/lib/data";

async function RhGuard({ children }: { children: React.ReactNode }) {
  const session = await requireAccess(["hr"]);
  const user = await getStore().getUser(session.userId);
  return (
    <div>
      <AreaHeader title="Espace RH" userName={user?.name} />
      <div className="p-4">{children}</div>
    </div>
  );
}

export default function RhLayout({ children }: LayoutProps<"/rh">) {
  return (
    <Suspense fallback={<p className="p-6" role="status">Chargement…</p>}>
      <RhGuard>{children}</RhGuard>
    </Suspense>
  );
}
