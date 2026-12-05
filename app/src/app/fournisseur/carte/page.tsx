import { Suspense } from "react";
import { AddLessonForm, AddStepForm } from "@/components/fournisseur/forms";
import { requireAccess } from "@/lib/auth";
import { addLessonAction, addStepAction } from "../actions";
import { loadFieldsAndSteps } from "../data";

export const metadata = { title: "Carte et leçons" };

async function Editor() {
  await requireAccess(["supplier"]);
  const { fields, steps } = await loadFieldsAndSteps();
  return (
    <div className="grid gap-8">
      <AddStepForm fields={fields} steps={steps} action={addStepAction} />
      <AddLessonForm fields={fields} steps={steps} action={addLessonAction} />
    </div>
  );
}

export default function SupplierRoadmapPage() {
  return (
    <main className="max-w-xl">
      <h1 className="mb-4 text-xl font-semibold">Carte et leçons</h1>
      <Suspense fallback={<p role="status">Chargement…</p>}>
        <Editor />
      </Suspense>
    </main>
  );
}
