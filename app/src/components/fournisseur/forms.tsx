"use client";
// placeholder: Lane A restyles
import { useActionState } from "react";
import type { Company, Field, FeedKind, LessonKind, RoadmapStep } from "@/lib/types";
import { FieldError, FormMessage } from "../shared/FormMessage";
import { IDLE, type FormState } from "../shared/form-state";
import { KIND_LABELS } from "../shared/labels";
import { SubmitButton } from "../shared/SubmitButton";

type Action = (prev: FormState, formData: FormData) => Promise<FormState>;

function Labeled({ label, name, state, children }: { label: string; name: string; state: FormState; children: React.ReactNode }) {
  return (
    <label className="grid gap-1">
      <span>{label}</span>
      {children}
      <FieldError state={state} name={name} />
    </label>
  );
}

const INPUT = "border p-2";

export function CompanySetupForm({ company, action }: { company: Company; action: Action }) {
  const [state, formAction] = useActionState(action, IDLE);
  return (
    <form action={formAction} className="grid gap-3 rounded border p-4">
      <h2 className="font-semibold">{company.name}</h2>
      <input type="hidden" name="companyId" value={company.id} />
      <Labeled label="Objectifs (un par ligne)" name="objectives" state={state}>
        <textarea name="objectives" rows={3} defaultValue={company.objectives.join("\n")} className={INPUT} />
      </Labeled>
      <Labeled label="Outils (séparés par des virgules)" name="stack" state={state}>
        <input name="stack" defaultValue={company.stack.join(", ")} className={INPUT} />
      </Labeled>
      <Labeled label="Workflows (une ligne par workflow, « Nom : description »)" name="workflows" state={state}>
        <textarea
          name="workflows"
          rows={4}
          defaultValue={company.workflows.map((w) => `${w.name} : ${w.description}`).join("\n")}
          className={INPUT}
        />
      </Labeled>
      <Labeled label="IA branchée chez le client" name="aiProviderLabel" state={state}>
        <input name="aiProviderLabel" defaultValue={company.aiProviderLabel} className={INPUT} />
      </Labeled>
      <FormMessage state={state} />
      <div>
        <SubmitButton pendingLabel="Enregistrement…">Enregistrer</SubmitButton>
      </div>
    </form>
  );
}

function StepOptions({ fields, steps }: { fields: Field[]; steps: RoadmapStep[] }) {
  return fields.map((f) => (
    <optgroup key={f.id} label={f.name}>
      {steps
        .filter((s) => s.fieldId === f.id)
        .map((s) => (
          <option key={s.id} value={s.id}>
            {s.title}
          </option>
        ))}
    </optgroup>
  ));
}

function FieldSelect({ fields, state, name = "fieldId" }: { fields: Field[]; state: FormState; name?: string }) {
  return (
    <Labeled label="Métier" name={name} state={state}>
      <select name={name} defaultValue="" className={INPUT}>
        <option value="" disabled>
          Choisis un métier
        </option>
        {fields.map((f) => (
          <option key={f.id} value={f.id}>
            {f.name}
          </option>
        ))}
      </select>
    </Labeled>
  );
}

const FEED_KINDS = Object.keys(KIND_LABELS) as FeedKind[];

export function PublishFeedForm({
  fields,
  steps,
  action,
}: {
  fields: Field[];
  steps: RoadmapStep[];
  action: Action;
}) {
  const [state, formAction] = useActionState(action, IDLE);
  return (
    <form action={formAction} className="grid gap-3">
      <FieldSelect fields={fields} state={state} />
      <Labeled label="Type" name="kind" state={state}>
        <select name="kind" defaultValue="news" className={INPUT}>
          {FEED_KINDS.map((k) => (
            <option key={k} value={k}>
              {KIND_LABELS[k]}
            </option>
          ))}
        </select>
      </Labeled>
      <Labeled label="Titre" name="title" state={state}>
        <input name="title" maxLength={160} className={INPUT} />
      </Labeled>
      <Labeled label="Résumé (2 à 3 phrases)" name="summary" state={state}>
        <textarea name="summary" rows={3} maxLength={600} className={INPUT} />
      </Labeled>
      <Labeled label="Texte complet (facultatif, pour un prompt par exemple)" name="body" state={state}>
        <textarea name="body" rows={4} maxLength={8000} className={INPUT} />
      </Labeled>
      <Labeled label="Lien de la source (facultatif)" name="sourceUrl" state={state}>
        <input name="sourceUrl" inputMode="url" placeholder="https://" className={INPUT} />
      </Labeled>
      <Labeled label="Nom de la source (facultatif)" name="sourceName" state={state}>
        <input name="sourceName" maxLength={120} className={INPUT} />
      </Labeled>
      <Labeled label="Étiquettes (séparées par des virgules)" name="tags" state={state}>
        <input name="tags" className={INPUT} />
      </Labeled>
      <fieldset className="grid gap-3 rounded border p-3">
        <legend>
          <label>
            <input type="checkbox" name="createStep" /> Créer une nouvelle étape sur la carte
          </label>
        </legend>
        <Labeled label="Titre de l'étape" name="stepTitle" state={state}>
          <input name="stepTitle" maxLength={160} className={INPUT} />
        </Labeled>
        <Labeled label="Description de l'étape" name="stepDescription" state={state}>
          <textarea name="stepDescription" rows={3} maxLength={800} className={INPUT} />
        </Labeled>
        <Labeled label="Étapes parentes (facultatif)" name="stepParentIds" state={state}>
          <select name="stepParentIds" multiple size={5} className={INPUT}>
            <StepOptions fields={fields} steps={steps} />
          </select>
        </Labeled>
      </fieldset>
      <FormMessage state={state} />
      <div>
        <SubmitButton pendingLabel="Publication…">Publier</SubmitButton>
      </div>
    </form>
  );
}

export function AddStepForm({ fields, steps, action }: { fields: Field[]; steps: RoadmapStep[]; action: Action }) {
  const [state, formAction] = useActionState(action, IDLE);
  return (
    <form action={formAction} className="grid gap-3 rounded border p-4">
      <h2 className="font-semibold">Ajouter une étape</h2>
      <FieldSelect fields={fields} state={state} />
      <Labeled label="Titre" name="title" state={state}>
        <input name="title" maxLength={160} className={INPUT} />
      </Labeled>
      <Labeled label="Description" name="description" state={state}>
        <textarea name="description" rows={3} maxLength={800} className={INPUT} />
      </Labeled>
      <Labeled label="Étapes parentes (facultatif)" name="parentIds" state={state}>
        <select name="parentIds" multiple size={5} className={INPUT}>
          <StepOptions fields={fields} steps={steps} />
        </select>
      </Labeled>
      <FormMessage state={state} />
      <div>
        <SubmitButton pendingLabel="Ajout…">Ajouter l&apos;étape</SubmitButton>
      </div>
    </form>
  );
}

const LESSON_KINDS: { value: LessonKind; label: string }[] = [
  { value: "demo", label: "Démo" },
  { value: "case", label: "Cas pratique" },
  { value: "tutorial", label: "Tutoriel" },
];

export function AddLessonForm({ fields, steps, action }: { fields: Field[]; steps: RoadmapStep[]; action: Action }) {
  const [state, formAction] = useActionState(action, IDLE);
  return (
    <form action={formAction} className="grid gap-3 rounded border p-4">
      <h2 className="font-semibold">Ajouter une leçon</h2>
      <Labeled label="Étape" name="stepId" state={state}>
        <select name="stepId" defaultValue="" className={INPUT}>
          <option value="" disabled>
            Choisis une étape
          </option>
          <StepOptions fields={fields} steps={steps} />
        </select>
      </Labeled>
      <Labeled label="Type" name="kind" state={state}>
        <select name="kind" defaultValue="tutorial" className={INPUT}>
          {LESSON_KINDS.map((k) => (
            <option key={k.value} value={k.value}>
              {k.label}
            </option>
          ))}
        </select>
      </Labeled>
      <Labeled label="Titre" name="title" state={state}>
        <input name="title" maxLength={160} className={INPUT} />
      </Labeled>
      <Labeled label="Contenu" name="content" state={state}>
        <textarea name="content" rows={6} maxLength={8000} className={INPUT} />
      </Labeled>
      <Labeled label="Durée (minutes)" name="minutes" state={state}>
        <input name="minutes" type="number" min={1} max={240} defaultValue={10} className={INPUT} />
      </Labeled>
      <FormMessage state={state} />
      <div>
        <SubmitButton pendingLabel="Ajout…">Ajouter la leçon</SubmitButton>
      </div>
    </form>
  );
}
