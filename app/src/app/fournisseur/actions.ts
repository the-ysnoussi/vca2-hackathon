"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { FormState } from "@/components/shared/form-state";
import { requireAccess } from "@/lib/auth";
import { fieldErrorsFrom, guarded, splitList, text, texts } from "@/lib/auth/action-utils";
import { getStore } from "@/lib/data";
import { addLesson, addRoadmapStep, publishFeedItem, saveCompanySetup } from "@/lib/engine";
import type { Workflow } from "@/lib/types";

const id = z.string().trim().min(1, "Ce champ est obligatoire.").max(100);
const title = z.string().trim().min(2, "Au moins 2 caractères.").max(160, "160 caractères au maximum.");

const httpUrl = z
  .string()
  .trim()
  .refine((v) => {
    try {
      const protocol = new URL(v).protocol;
      return protocol === "https:" || protocol === "http:";
    } catch {
      return false;
    }
  }, "Le lien doit commencer par http:// ou https://.");

/** Empty string → null, otherwise validated. */
const optional = <T extends z.ZodType<string>>(schema: T) =>
  z.union([z.literal("").transform(() => null), schema]);

function slug(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// ---------- Company setup ----------

const CompanySchema = z.object({
  companyId: id,
  objectives: z.array(z.string().max(300, "300 caractères au maximum par objectif.")).max(20, "20 objectifs au maximum."),
  stack: z.array(z.string().max(60, "60 caractères au maximum par outil.")).max(40, "40 outils au maximum."),
  workflows: z.array(z.string().max(600, "600 caractères au maximum par workflow.")).max(30, "30 workflows au maximum."),
  aiProviderLabel: z.string().trim().min(1, "Indique l'IA utilisée.").max(120),
});

export async function saveCompanySetupAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await requireAccess(["supplier"]);
  const parsed = CompanySchema.safeParse({
    companyId: text(formData, "companyId"),
    objectives: splitLines(text(formData, "objectives")),
    stack: splitList(text(formData, "stack")),
    workflows: splitLines(text(formData, "workflows")),
    aiProviderLabel: text(formData, "aiProviderLabel"),
  });
  if (!parsed.success) return fieldErrorsFrom(parsed.error);

  return guarded(async () => {
    const existing = await getStore().getCompany(parsed.data.companyId);
    const workflows = toWorkflows(parsed.data.workflows, existing?.workflows ?? []);
    await saveCompanySetup(
      {
        companyId: parsed.data.companyId,
        objectives: parsed.data.objectives,
        stack: parsed.data.stack,
        workflows,
        aiProviderLabel: parsed.data.aiProviderLabel,
      },
      session,
    );
    revalidatePath("/fournisseur/entreprises");
    revalidatePath("/rh", "layout");
    return { status: "success", message: "Enregistré." };
  });
}

function splitLines(raw: string): string[] {
  return raw
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
}

/** "Name : description" lines → workflows; an existing workflow with the same name keeps its id. */
function toWorkflows(lines: string[], existing: Workflow[]): Workflow[] {
  const used = new Set<string>();
  return lines.map((line, index) => {
    const colon = line.indexOf(":");
    const name = (colon === -1 ? line : line.slice(0, colon)).trim();
    const description = colon === -1 ? "" : line.slice(colon + 1).trim();
    const known = existing.find((w) => w.name.toLowerCase() === name.toLowerCase());
    let workflowId = known?.id ?? `wf-${slug(name) || index + 1}`;
    while (used.has(workflowId)) workflowId = `${workflowId}-${index + 1}`;
    used.add(workflowId);
    return { id: workflowId, name, description };
  });
}

// ---------- Feed ----------

const FeedSchema = z
  .object({
    fieldId: id,
    kind: z.enum(["skill", "repo", "prompt", "tool", "project", "news"], "Choisis un type."),
    title,
    summary: z.string().trim().min(10, "Au moins 10 caractères.").max(600, "600 caractères au maximum."),
    body: optional(z.string().trim().max(8000, "8000 caractères au maximum.")),
    sourceUrl: optional(httpUrl),
    sourceName: optional(z.string().trim().max(120)),
    tags: z.array(z.string().max(40)).max(10, "10 étiquettes au maximum."),
    createStep: z.boolean(),
    stepTitle: z.string().trim(),
    stepDescription: z.string().trim(),
    stepParentIds: z.array(z.string().max(100)).max(10),
  })
  .superRefine((v, ctx) => {
    if (!v.createStep) return;
    if (v.stepTitle.length < 2) ctx.addIssue({ code: "custom", path: ["stepTitle"], message: "Donne un titre à l'étape." });
    if (v.stepDescription.length < 10) {
      ctx.addIssue({ code: "custom", path: ["stepDescription"], message: "Décris l'étape en une phrase au moins." });
    }
  });

export async function publishFeedAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await requireAccess(["supplier"]);
  const parsed = FeedSchema.safeParse({
    fieldId: text(formData, "fieldId"),
    kind: text(formData, "kind"),
    title: text(formData, "title"),
    summary: text(formData, "summary"),
    body: text(formData, "body").trim(),
    sourceUrl: text(formData, "sourceUrl").trim(),
    sourceName: text(formData, "sourceName").trim(),
    tags: splitList(text(formData, "tags")),
    createStep: formData.get("createStep") !== null,
    stepTitle: text(formData, "stepTitle"),
    stepDescription: text(formData, "stepDescription"),
    stepParentIds: texts(formData, "stepParentIds"),
  });
  if (!parsed.success) return fieldErrorsFrom(parsed.error);
  const v = parsed.data;

  return guarded(async () => {
    await publishFeedItem(
      {
        fieldId: v.fieldId,
        kind: v.kind,
        title: v.title,
        summary: v.summary,
        body: v.body,
        sourceUrl: v.sourceUrl,
        sourceName: v.sourceName,
        tags: v.tags,
        newStep: v.createStep
          ? { fieldId: v.fieldId, title: v.stepTitle, description: v.stepDescription, parentIds: v.stepParentIds }
          : null,
      },
      session,
    );
    revalidatePath("/app", "layout");
    return { status: "success", message: v.createStep ? "Publié, avec sa nouvelle étape." : "Publié dans le fil." };
  });
}

// ---------- Roadmap steps and lessons ----------

const StepSchema = z.object({
  fieldId: id,
  title,
  description: z.string().trim().min(10, "Au moins 10 caractères.").max(800, "800 caractères au maximum."),
  parentIds: z.array(z.string().max(100)).max(10),
});

export async function addStepAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await requireAccess(["supplier"]);
  const parsed = StepSchema.safeParse({
    fieldId: text(formData, "fieldId"),
    title: text(formData, "title"),
    description: text(formData, "description"),
    parentIds: texts(formData, "parentIds"),
  });
  if (!parsed.success) return fieldErrorsFrom(parsed.error);

  return guarded(async () => {
    await addRoadmapStep(parsed.data, session);
    revalidatePath("/app", "layout");
    revalidatePath("/fournisseur/carte");
    return { status: "success", message: "Étape ajoutée à la carte." };
  });
}

const LessonSchema = z.object({
  stepId: id,
  kind: z.enum(["demo", "case", "tutorial"], "Choisis un type."),
  title,
  content: z.string().trim().min(10, "Au moins 10 caractères.").max(8000, "8000 caractères au maximum."),
  minutes: z.coerce.number("Indique une durée en minutes.").int("Un nombre entier de minutes.").min(1, "Au moins 1 minute.").max(240, "240 minutes au maximum."),
});

export async function addLessonAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await requireAccess(["supplier"]);
  const parsed = LessonSchema.safeParse({
    stepId: text(formData, "stepId"),
    kind: text(formData, "kind"),
    title: text(formData, "title"),
    content: text(formData, "content"),
    minutes: text(formData, "minutes"),
  });
  if (!parsed.success) return fieldErrorsFrom(parsed.error);

  return guarded(async () => {
    await addLesson(parsed.data, session);
    revalidatePath("/app", "layout");
    return { status: "success", message: "Leçon ajoutée." };
  });
}
