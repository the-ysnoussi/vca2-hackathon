import Link from "next/link";
import { Suspense } from "react";
import { z } from "zod";
import { DecidedProposalRow, PendingProposalCard, ScoutForm } from "@/components/fournisseur/Proposals";
import { requireAccess } from "@/lib/auth";
import { getStore } from "@/lib/data";
import { listProposals } from "@/lib/engine/curriculum";
import { decideProposalAction, runScoutAction } from "./actions";

export const metadata = { title: "Propositions de l'IA" };

const DEFAULT_FIELD = "marketing";
const searchSchema = z.object({ champ: z.string().trim().max(100).optional().catch(undefined) });

async function Proposals({ searchParams }: { searchParams: PageProps<"/fournisseur/propositions">["searchParams"] }) {
  const session = await requireAccess(["supplier"]);
  const store = getStore();
  const fields = await store.listFields();
  const { champ } = searchSchema.parse(await searchParams);
  const field = fields.find((f) => f.id === champ) ?? fields.find((f) => f.id === DEFAULT_FIELD) ?? fields[0];
  if (!field) return <p>Aucun métier n&apos;est configuré pour l&apos;instant.</p>;

  const [all, steps, feed] = await Promise.all([
    listProposals(session, { fieldId: field.id }),
    store.listSteps(field.id),
    store.listFeed(field.id, { limit: 200 }),
  ]);
  const stepsById = Object.fromEntries(steps.map((s) => [s.id, s]));
  const feedById = Object.fromEntries(feed.map((f) => [f.id, f]));
  const pending = all.filter((p) => p.status === "pending");
  const decided = all.filter((p) => p.status !== "pending");

  return (
    <div className="grid gap-6">
      <nav aria-label="Métier" className="flex flex-wrap gap-3">
        {fields.map((f) => (
          <Link key={f.id} href={`/fournisseur/propositions?champ=${f.id}`} aria-current={f.id === field.id ? "page" : undefined} className={f.id === field.id ? "font-semibold underline" : ""}>
            {f.name}
          </Link>
        ))}
      </nav>
      <section className="grid gap-2">
        <p>L&apos;IA lit le fil des 14 derniers jours de ce métier et propose des étapes qui manquent à la carte. Rien n&apos;est publié sans ton accord.</p>
        <ScoutForm fieldId={field.id} action={runScoutAction} />
      </section>
      <section className="grid gap-3" aria-label="À valider">
        <h2 className="font-semibold">À valider ({pending.length})</h2>
        {pending.length === 0 ? (
          <p>Aucune proposition en attente. Lance l&apos;analyse pour voir ce que dit le fil de la semaine.</p>
        ) : (
          pending.map((p) => <PendingProposalCard key={p.id} proposal={p} stepsById={stepsById} feedById={feedById} action={decideProposalAction} />)
        )}
      </section>
      {decided.length > 0 && (
        <section className="grid gap-2" aria-label="Déjà décidées">
          <h2 className="font-semibold">Déjà décidées</h2>
          <ul className="grid gap-1">
            {decided.map((p) => (
              <DecidedProposalRow key={p.id} proposal={p} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export default function ProposalsPage({ searchParams }: PageProps<"/fournisseur/propositions">) {
  return (
    <main className="max-w-2xl">
      <h1 className="mb-4 text-xl font-semibold">Propositions de l&apos;IA</h1>
      <Suspense fallback={<p role="status">Chargement…</p>}>
        <Proposals searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
