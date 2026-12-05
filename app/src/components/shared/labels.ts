import type { AccessLevel, FeedKind, StepStatus } from "@/lib/types";

export const ACCESS_LABELS: Record<AccessLevel, string> = {
  employee: "Employé",
  hr: "RH",
  supplier: "Fournisseur",
  admin: "Admin",
};

export const KIND_LABELS: Record<FeedKind, string> = {
  skill: "Compétence",
  repo: "Dépôt",
  prompt: "Prompt",
  tool: "Outil",
  project: "Projet",
  news: "Actu",
};

export const STATUS_LABELS: Record<StepStatus, string> = {
  locked: "Verrouillée",
  available: "Disponible",
  in_progress: "En cours",
  done: "Terminée",
};

const dayFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "full", timeZone: "Europe/Paris" });
const shortFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeZone: "Europe/Paris" });

export function formatDay(iso: string): string {
  return dayFormat.format(new Date(iso));
}

export function formatDate(iso: string | null): string {
  return iso ? shortFormat.format(new Date(iso)) : "Aucune activité";
}
