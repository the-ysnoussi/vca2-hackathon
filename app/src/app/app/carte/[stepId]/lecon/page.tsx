import Link from "next/link";
import { Suspense } from "react";
import { LessonView } from "@/components/lesson/LessonView";
import { PrepareLessonForm } from "@/components/lesson/PrepareLessonForm";
import { requireAccess } from "@/lib/auth";
import { EngineError } from "@/lib/engine";
import { getLesson, listMyAttempts } from "@/lib/engine/lessons";
import type { LessonAttempt, LessonPlan } from "@/lib/types";
import { stepArt } from "@/components/lesson/art";
import styles from "@/components/lesson/lesson.module.css";
import { prepareLessonAction, submitExerciseAction } from "./actions";

export const metadata = { title: "Ma leçon" };
// Generating a lesson takes 30 to 90 s; this lifts the platform limit for the server actions used on this page.
export const maxDuration = 180;

type PageParams = { params: Promise<{ stepId: string }>; searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

const BACK = (
  <p>
    <Link href="/app/carte" className="alt">
      ← Retour à ma carte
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
        <div className={styles.prepare}>
          {/* eslint-disable-next-line @next/next/no-img-element -- painted error state */}
          <img src="/icons/error.webp" alt="" />
          <p role="alert">{ERROR_TEXT[error.code]}</p>
          {BACK}
        </div>
      );
    }
    throw error;
  }

  if (!lesson) {
    return (
      <div className={`enter ${styles.prepare}`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- painted skill object */}
        <img src={stepArt(stepId)} alt="" />
        <div className="eyebrow">Ma leçon</div>
        <h1 className="h-fell">Une leçon écrite pour toi</h1>
        <p>
          À partir de ton poste, de tes tâches et des règles du cabinet. Compte une dizaine de minutes, avec un exercice
          corrigé à la fin.
        </p>
        <PrepareLessonForm stepId={stepId} forUserId={pour ?? null} action={prepareLessonAction} />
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
      <Suspense fallback={<Waiting />}>
        <Lesson {...props} />
      </Suspense>
    </main>
  );
}

function Waiting() {
  return (
    <div className={styles.waiting} role="status">
      {/* eslint-disable-next-line @next/next/no-img-element -- painted hourglass */}
      <img src="/icons/loading.webp" alt="" />
      <p>On ouvre ta leçon…</p>
    </div>
  );
}
