import Link from "next/link";
import { Suspense } from "react";
import { AreaHeader } from "@/components/shared/AreaHeader";
import { requireAccess } from "@/lib/auth";
import { getStore } from "@/lib/data";

async function SupplierGuard({ children }: { children: React.ReactNode }) {
  const session = await requireAccess(["supplier"]);
  const user = await getStore().getUser(session.userId);
  return (
    <div>
      <AreaHeader title="Console fournisseur" userName={user?.name} />
      <nav aria-label="Console fournisseur" className="flex gap-4 border-b px-4 py-2">
        <Link href="/fournisseur">Accueil</Link>
        <Link href="/fournisseur/entreprises">Entreprises</Link>
        <Link href="/fournisseur/fil">Fil</Link>
        <Link href="/fournisseur/carte">Carte</Link>
        <Link href="/fournisseur/propositions">Propositions de l&apos;IA</Link>
      </nav>
      <div className="p-4">{children}</div>
    </div>
  );
}

export default function SupplierLayout({ children }: LayoutProps<"/fournisseur">) {
  return (
    <Suspense fallback={<p className="p-6" role="status">Chargement…</p>}>
      <SupplierGuard>{children}</SupplierGuard>
    </Suspense>
  );
}
