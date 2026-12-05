import { Suspense } from "react";
import { AreaHeader } from "@/components/shared/AreaHeader";
import { requireAccess } from "@/lib/auth";
import { getStore } from "@/lib/data";

async function AdminGuard({ children }: { children: React.ReactNode }) {
  const session = await requireAccess(["admin"]);
  const user = await getStore().getUser(session.userId);
  return (
    <div>
      <AreaHeader title="Admin" userName={user?.name} />
      <div className="p-4">{children}</div>
    </div>
  );
}

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<p className="p-6" role="status">Chargement…</p>}>
      <AdminGuard>{children}</AdminGuard>
    </Suspense>
  );
}
