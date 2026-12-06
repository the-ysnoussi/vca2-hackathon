import Link from "next/link";
import { Suspense } from "react";
import { HR_ROLES } from "@/components/flow/hr-data";
import { HrBoard } from "@/components/rh/HrBoard";
import { requireAccess } from "@/lib/auth";
import { getStore } from "@/lib/data";
import { resolveCompanyId } from "./company";

export const metadata = { title: "Espace RH" };

async function Team({ searchParams }: { searchParams: PageProps<"/rh">["searchParams"] }) {
  const session = await requireAccess(["hr"]);
  const { company } = await searchParams;
  const companyId = resolveCompanyId(session, company);

  if (!companyId) {
    // Admin without a chosen company
    const companies = await getStore().listCompanies();
    return (
      <div>
        <p className="mb-2">Choisis une entreprise.</p>
        <ul className="grid gap-2">
          {companies.map((c) => (
            <li key={c.id}>
              <Link href={`/rh?company=${encodeURIComponent(c.id)}`} className="underline">
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const firm = (await getStore().listCompanies()).find((c) => c.id === companyId);
  if (!firm) return <p>Cette entreprise est introuvable.</p>;
  return <HrBoard firm={firm.name} teams={HR_ROLES} />;
}

export default function RhPage(props: PageProps<"/rh">) {
  return (
    <main>
      <Suspense fallback={<p role="status">Chargement de l&apos;équipe…</p>}>
        <Team searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}
