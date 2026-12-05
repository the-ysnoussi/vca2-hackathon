import Link from "next/link";
import { Suspense } from "react";
import { TeamOverview } from "@/components/rh/TeamOverview";
import { requireAccess } from "@/lib/auth";
import { getStore } from "@/lib/data";
import { getHrTeamView } from "@/lib/engine";
import { companyQuery, resolveCompanyId } from "./company";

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

  const view = await getHrTeamView(companyId);
  if (!view) return <p>Cette entreprise est introuvable.</p>;
  return <TeamOverview view={view} companyQuery={companyQuery(session, companyId)} />;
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
