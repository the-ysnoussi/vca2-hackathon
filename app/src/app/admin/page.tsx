import { Suspense } from "react";
import { AdminOverview } from "@/components/admin/AdminOverview";
import { requireAccess } from "@/lib/auth";
import { getStore } from "@/lib/data";

export const metadata = { title: "Admin" };

async function Overview() {
  await requireAccess(["admin"]);
  const store = getStore();
  const [counts, users] = await Promise.all([store.counts(), store.listUsers()]);
  return <AdminOverview counts={counts} users={users} />;
}

export default function AdminPage() {
  return (
    <main>
      <h1 className="mb-4 text-xl font-semibold">Vue d&apos;ensemble</h1>
      <Suspense fallback={<p role="status">Chargement…</p>}>
        <Overview />
      </Suspense>
    </main>
  );
}
