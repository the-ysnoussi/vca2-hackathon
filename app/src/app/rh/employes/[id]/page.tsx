import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EmployeeDetail } from "@/components/rh/EmployeeDetail";
import { requireAccess } from "@/lib/auth";
import { getHrTeamView } from "@/lib/engine";
import { companyQuery, resolveCompanyId } from "../../company";

export const metadata = { title: "Fiche employé" };

async function Employee({
  params,
  searchParams,
}: {
  params: PageProps<"/rh/employes/[id]">["params"];
  searchParams: PageProps<"/rh/employes/[id]">["searchParams"];
}) {
  const session = await requireAccess(["hr"]);
  const [{ id }, { company }] = await Promise.all([params, searchParams]);
  const companyId = resolveCompanyId(session, company);
  if (!companyId) notFound();

  // Only employees of the company in the team view can be shown: this is the "belongs to your company" check.
  const view = await getHrTeamView(companyId);
  const overview = view?.employees.find((e) => e.user.id === id);
  if (!overview) notFound();

  return (
    <>
      <Link href={`/rh${companyQuery(session, companyId)}`} className="mb-4 inline-block underline">
        Retour à l&apos;équipe
      </Link>
      <EmployeeDetail overview={overview} />
    </>
  );
}

export default function EmployeePage(props: PageProps<"/rh/employes/[id]">) {
  return (
    <main>
      <Suspense fallback={<p role="status">Chargement…</p>}>
        <Employee params={props.params} searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}
