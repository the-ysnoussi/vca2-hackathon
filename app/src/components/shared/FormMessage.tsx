import type { FormState } from "./form-state";

export function FormMessage({ state }: { state: FormState }) {
  if (state.status === "idle" || !state.message) return null;
  return (
    <p role={state.status === "error" ? "alert" : "status"} style={{ margin: 0, fontSize: 14, color: state.status === "error" ? "var(--alert)" : "var(--c)" }}>
      {state.message}
    </p>
  );
}

export function FieldError({ state, name }: { state: FormState; name: string }) {
  const message = state.fieldErrors?.[name];
  return message ? <span role="alert" style={{ display: "block", fontSize: 13.5, color: "var(--alert)" }}>{message}</span> : null;
}
