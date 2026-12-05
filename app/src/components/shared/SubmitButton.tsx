"use client";
// placeholder: Lane A restyles
import { useFormStatus } from "react-dom";

export function SubmitButton({ children, pendingLabel = "Un instant…" }: { children: React.ReactNode; pendingLabel?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="rounded border px-4 py-2 disabled:opacity-50">
      {pending ? pendingLabel : children}
    </button>
  );
}
