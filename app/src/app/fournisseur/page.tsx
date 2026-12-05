import { Suspense } from "react";
import { ConsoleHome } from "@/components/fournisseur/ConsoleHome";
import { requireAccess } from "@/lib/auth";

export const metadata = { title: "Console fournisseur" };

async function Home() {
  await requireAccess(["supplier"]);
  return <ConsoleHome />;
}

export default function SupplierPage() {
  return (
    <main>
      <h1 className="mb-4 text-xl font-semibold">Que veux-tu faire ?</h1>
      <Suspense fallback={<p role="status">Chargement…</p>}>
        <Home />
      </Suspense>
    </main>
  );
}
