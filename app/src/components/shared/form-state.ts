// placeholder: Lane A restyles
export interface FormState {
  status: "idle" | "success" | "error";
  message?: string;
  /** field name → French message */
  fieldErrors?: Record<string, string>;
}

export const IDLE: FormState = { status: "idle" };
