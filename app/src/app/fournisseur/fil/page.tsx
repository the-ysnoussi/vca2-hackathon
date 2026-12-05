import { Suspense } from "react";
import { PublishFeedForm } from "@/components/fournisseur/forms";
import { requireAccess } from "@/lib/auth";
import { publishFeedAction } from "../actions";
import { loadFieldsAndSteps } from "../data";

export const metadata = { title: "Publier dans le fil" };

async function Publish() {
  await requireAccess(["supplier"]);
  const { fields, steps } = await loadFieldsAndSteps();
  return <PublishFeedForm fields={fields} steps={steps} action={publishFeedAction} />;
}

export default function PublishFeedPage() {
  return (
    <main className="max-w-xl">
      <h1 className="mb-4 text-xl font-semibold">Publier dans le fil</h1>
      <Suspense fallback={<p role="status">Chargement…</p>}>
        <Publish />
      </Suspense>
    </main>
  );
}
