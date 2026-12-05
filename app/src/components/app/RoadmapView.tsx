// placeholder: Lane A restyles (Lane A draws the real tree)
import Link from "next/link";
import type { Roadmap, RoadmapNode } from "@/lib/types";
import type { FormState } from "../shared/form-state";
import { STATUS_LABELS } from "../shared/labels";
import { StepProgressForm } from "./StepProgressForm";

type ProgressAction = (prev: FormState, formData: FormData) => Promise<FormState>;

const KIND_LABELS_LESSON = { demo: "démo", case: "cas pratique", tutorial: "tutoriel" } as const;

function groupByDepth(nodes: RoadmapNode[]): RoadmapNode[][] {
  const rows = new Map<number, RoadmapNode[]>();
  for (const node of nodes) rows.set(node.depth, [...(rows.get(node.depth) ?? []), node]);
  return [...rows.entries()].sort(([a], [b]) => a - b).map(([, list]) => list);
}

function StepPanel({ node, nodes, action }: { node: RoadmapNode; nodes: RoadmapNode[]; action: ProgressAction }) {
  const parents = node.parentIds.map((id) => nodes.find((n) => n.id === id)?.title).filter(Boolean);
  return (
    <section aria-label={`Détail : ${node.title}`} className="rounded border p-4">
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-lg font-semibold">{node.title}</h2>
        <Link href="/app/carte" className="underline">Fermer</Link>
      </div>
      <p className="text-sm">
        {STATUS_LABELS[node.status]}
        {node.isNew ? " · Nouveau" : ""}
      </p>
      <p className="my-3">{node.description}</p>
      {node.status === "locked" && parents.length > 0 ? <p className="text-sm">Il faut d&apos;abord : {parents.join(", ")}.</p> : null}
      <h3 className="mt-4 font-semibold">Leçons</h3>
      {node.lessons.length === 0 ? (
        <p>Pas encore de leçon pour cette étape.</p>
      ) : (
        <ol className="grid list-decimal gap-2 pl-5">
          {node.lessons.map((lesson) => (
            <li key={lesson.id}>
              <strong>{lesson.title}</strong> ({KIND_LABELS_LESSON[lesson.kind]}, {lesson.minutes} min)
              <p className="whitespace-pre-line">{lesson.content}</p>
            </li>
          ))}
        </ol>
      )}
      {node.status !== "locked" ? (
        <p className="mt-4">
          <Link href={`/app/carte/${encodeURIComponent(node.id)}/lecon`} className="underline">
            Ma leçon
          </Link>
        </p>
      ) : null}
      <div className="mt-4">
        <StepProgressForm stepId={node.id} status={node.status} action={action} />
      </div>
    </section>
  );
}


export function RoadmapView({
  roadmap,
  selectedStepId,
  action,
}: {
  roadmap: Roadmap;
  selectedStepId: string | null;
  action: ProgressAction;
}) {
  const selected = roadmap.nodes.find((n) => n.id === selectedStepId) ?? null;
  if (roadmap.nodes.length === 0) return <p>Ta carte est vide pour l&apos;instant.</p>;
  return (
    <div className="grid gap-6">
      <h2 className="text-lg font-semibold">{roadmap.field.name}</h2>
      {groupByDepth(roadmap.nodes).map((row) => (
        <ul key={row[0].depth} className="flex flex-wrap gap-3">
          {row.map((node) => (
            <li key={node.id}>
              <Link
                href={`/app/carte?step=${encodeURIComponent(node.id)}`}
                aria-current={node.id === selected?.id ? "step" : undefined}
                className="block rounded border p-3"
              >
                <span className="block font-medium">{node.title}</span>
                <span className="text-sm">
                  {STATUS_LABELS[node.status]}
                  {node.isNew ? " · Nouveau" : ""}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ))}
      {selected ? <StepPanel node={selected} nodes={roadmap.nodes} action={action} /> : null}
    </div>
  );
}

