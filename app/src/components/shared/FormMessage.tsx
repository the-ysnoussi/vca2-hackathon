// placeholder: Lane A restyles
import type { FormState } from "./form-state";

export function FormMessage({ state }: { state: FormState }) {
  if (state.status === "idle" || !state.message) return null;
  return (
    <p role={state.status === "error" ? "alert" : "status"} className={state.status === "error" ? "text-red-700" : "text-green-700"}>
      {state.message}
    </p>
  );
}

export function FieldError({ state, name }: { state: FormState; name: string }) {
  const message = state.fieldErrors?.[name];
  return message ? <span role="alert" className="block text-sm text-red-700">{message}</span> : null;
}
