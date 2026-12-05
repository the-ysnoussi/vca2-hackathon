"use client";
// placeholder: Lane A restyles
import { useActionState } from "react";
import type { StepStatus } from "@/lib/types";
import { FormMessage } from "../shared/FormMessage";
import { IDLE, type FormState } from "../shared/form-state";

type ProgressAction = (prev: FormState, formData: FormData) => Promise<FormState>;

export function StepProgressForm({
  stepId,
  status,
  action,
}: {
  stepId: string;
  status: StepStatus;
  action: ProgressAction;
}) {
  const [state, formAction] = useActionState(action, IDLE);
  if (status === "locked") return <p>Termine d&apos;abord les étapes précédentes pour débloquer celle-ci.</p>;
  if (status === "done") return <p>Tu as terminé cette étape.</p>;
  return (
    <form action={formAction} className="flex flex-wrap items-center gap-3">
      <input type="hidden" name="stepId" value={stepId} />
      {status === "available" ? (
        <button type="submit" name="status" value="in_progress" className="rounded border px-4 py-2">
          Je commence
        </button>
      ) : null}
      <button type="submit" name="status" value="done" className="rounded border px-4 py-2">
        J&apos;ai terminé
      </button>
      <FormMessage state={state} />
    </form>
  );
}

