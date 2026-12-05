import { Suspense } from "react";
import { RoadmapView } from "@/components/app/RoadmapView";
import { requireAccess } from "@/lib/auth";
import { getRoadmapForUser } from "@/lib/engine";
import { setStepProgressAction } from "./actions";

export const metadata = { title: "Ma carte" };

async function Roadmap({ searchParams }: { searchParams: PageProps<"/app/carte">["searchParams"] }) {
  const session = await requireAccess(["employee"]);
  const { step } = await searchParams;
  const roadmap = await getRoadmapForUser(session.userId);
  if (!roadmap) return <p>Ta carte apparaîtra dès que ton rôle sera défini.</p>;
  return (
    <RoadmapView
      roadmap={roadmap}
      selectedStepId={typeof step === "string" ? step : null}
      action={setStepProgressAction}
    />
  );
}

export default function RoadmapPage(props: PageProps<"/app/carte">) {
  return (
    <main>
      <h1 className="mb-4 text-xl font-semibold">Ma carte</h1>
      <Suspense fallback={<p role="status">Chargement de ta carte…</p>}>
        <Roadmap searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}
