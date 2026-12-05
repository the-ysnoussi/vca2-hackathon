import Link from "next/link";
import { Suspense } from "react";
import { LessonView } from "@/components/lesson/LessonView";
import { PrepareLessonForm } from "@/components/lesson/PrepareLessonForm";
import { requireAccess } from "@/lib/auth";
import { EngineError } from "@/lib/engine";
import { getLesson, listMyAttempts } from "@/lib/engine/lessons";
import type { LessonAttempt, LessonPlan } from "@/lib/types";
import { prepareLessonAction, submitExerciseAction } from "./actions";

export const metadata = { title: "Ma leçon" };
// Generating a lesson takes 30 to 90 s; this lifts the platform limit for the server actions used on this page.
export const maxDuration = 180;

type PageParams = { params: Promise<{ stepId: string }>; searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

const BACK = (
  <p className="mt-4">
    <Link href="/app/carte" className="underline">
      Retour à ma carte
    </Link>
  </p>
);

const ERROR_TEXT: Record<EngineError["code"], string> = {
  forbidden: "Cette leçon n'est pas disponible pour ton profil.",
  not_found: "Cette étape n'existe pas sur ta carte.",
  invalid: "Cette adresse n'est pas valide.",
  locked: "Termine d'abord les étapes précédentes pour débloquer cette leçon.",
};

async function Lesson({ params, searchParams }: PageParams) {
  const session = await requireAccess(["employee"]);
  const { stepId } = await params;
  const query = await searchParams;
  // An admin looks at a given employee's lesson with ?pour=<userId>.
  const pour = session.access === "admin" && typeof query.pour === "string" ? query.pour : undefined;

  let lesson: LessonPlan | null = null;
  let attempts: LessonAttempt[] = [];
  try {
    lesson = await getLesson(stepId, session, { forUserId: pour });
    if (lesson && session.access === "employee") attempts = await listMyAttempts(stepId, session);
  } catch (error) {
    if (error instanceof EngineError) {
      return (
        <div>
          <p role="alert">{ERROR_TEXT[error.code]}</p>
          {BACK}
        </div>
      );
    }
    throw error;
  }

  if (!lesson) {
    return (
      <div>
        <p className="mb-4 max-w-prose">
          Une leçon écrite pour toi : à partir de ton poste, de tes tâches et des règles du cabinet. Compte une dizaine de minutes.
        </p>
        <PrepareLessonForm stepId={stepId} forUserId={pour ?? null} action={prepareLessonAction} />
        {BACK}
      </div>
    );
  }

  return (
    <LessonView
      lesson={lesson}
      attempts={attempts}
      canSubmit={session.access === "employee"}
      canRegenerate={session.access === "admin"}
      forUserId={pour ?? null}
      prepareAction={prepareLessonAction}
      submitAction={submitExerciseAction}
    />
  );
}

export default function LessonPage(props: PageParams) {
  return (
    <main>
      <h1 className="mb-4 text-xl font-semibold">Ma leçon</h1>
      <Suspense fallback={<p role="status">Chargement de ta leçon…</p>}>
        <Lesson {...props} />
      </Suspense>
    </main>
  );
}
