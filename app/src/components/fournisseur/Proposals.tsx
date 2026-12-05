"use client";
// placeholder: Lane A restyles
import { useActionState } from "react";
import type { CurriculumProposal, FeedItem, RoadmapStep } from "@/lib/types";
import { FormMessage } from "../shared/FormMessage";
import { IDLE, type FormState } from "../shared/form-state";
import { SubmitButton } from "../shared/SubmitButton";

type Action = (prev: FormState, formData: FormData) => Promise<FormState>;

export function ScoutForm({ fieldId, action }: { fieldId: string; action: Action }) {
  const [state, formAction] = useActionState(action, IDLE);
  return (
    <form action={formAction} className="grid gap-2">
      <input type="hidden" name="fieldId" value={fieldId} />
      <div>
        <SubmitButton pendingLabel="L'IA lit le fil de la semaine…">Lancer l&apos;analyse du fil</SubmitButton>
      </div>
      <FormMessage state={state} />
    </form>
  );
}

function DecideForm({ proposalId, decision, action, children }: { proposalId: string; decision: "approve" | "reject"; action: Action; children: React.ReactNode }) {
  const [state, formAction] = useActionState(action, IDLE);
  return (
    <form action={formAction} className="grid gap-1">
      <input type="hidden" name="proposalId" value={proposalId} />
      <input type="hidden" name="decision" value={decision} />
      <SubmitButton pendingLabel={decision === "approve" ? "Publication…" : "Un instant…"}>{children}</SubmitButton>
      <FormMessage state={state} />
    </form>
  );
}

interface CardProps {
  proposal: CurriculumProposal;
  stepsById: Record<string, RoadmapStep>;
  feedById: Record<string, FeedItem>;
  action: Action;
}

export function PendingProposalCard({ proposal, stepsById, feedById, action }: CardProps) {
  const parents = proposal.parentIds.map((id) => stepsById[id]?.title).filter((t): t is string => Boolean(t));
  const items = proposal.feedItemIds.map((id) => feedById[id]).filter((f): f is FeedItem => Boolean(f));
  return (
    <article className="grid gap-3 rounded border p-4">
      <h3 className="font-semibold">{proposal.title}</h3>
      <p>{proposal.description}</p>
      <p className="text-sm">
        <strong>Après :</strong> {parents.length ? parents.join(", ") : "aucune étape (point de départ)"}
      </p>
      <p className="text-sm">
        <strong>Pourquoi maintenant :</strong> {proposal.whyNow}
      </p>
      {items.length > 0 && (
        <div className="text-sm">
          <strong>Dans le fil :</strong>
          <ul className="list-disc pl-5">
            {items.map((f) => (
              <li key={f.id}>
                {f.sourceUrl ? (
                  <a href={f.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">
                    {f.title}
                  </a>
                ) : (
                  f.title
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="flex flex-wrap gap-3">
        <DecideForm proposalId={proposal.id} decision="approve" action={action}>
          Valider et publier
        </DecideForm>
        <DecideForm proposalId={proposal.id} decision="reject" action={action}>
          Écarter
        </DecideForm>
      </div>
    </article>
  );
}

export function DecidedProposalRow({ proposal }: { proposal: CurriculumProposal }) {
  const approved = proposal.status === "approved";
  return (
    <li className="flex flex-wrap gap-2">
      <span className="font-medium">{proposal.title}</span>
      <span className="text-sm">{approved ? "Publiée sur la carte" : "Écartée"}</span>
      {proposal.decidedAt && <time className="text-sm" dateTime={proposal.decidedAt}>{new Date(proposal.decidedAt).toLocaleDateString("fr-FR")}</time>}
    </li>
  );
}
