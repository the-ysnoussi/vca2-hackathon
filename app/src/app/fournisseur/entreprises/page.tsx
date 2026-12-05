import { Suspense } from "react";
import { CompanySetupForm } from "@/components/fournisseur/forms";
import { requireAccess } from "@/lib/auth";
import { getStore } from "@/lib/data";
import { saveCompanySetupAction } from "../actions";

export const metadata = { title: "Entreprises" };

async function Companies() {
  await requireAccess(["supplier"]);
  const companies = await getStore().listCompanies();
  if (companies.length === 0) return <p>Aucune entreprise cliente pour le moment.</p>;
  return (
    <div className="grid gap-6">
      {companies.map((c) => (
        <CompanySetupForm key={c.id} company={c} action={saveCompanySetupAction} />
      ))}
    </div>
  );
}

export default function CompaniesPage() {
  return (
    <main>
      <h1 className="mb-4 text-xl font-semibold">Entreprises</h1>
      <Suspense fallback={<p role="status">Chargement…</p>}>
        <Companies />
      </Suspense>
    </main>
  );
}
