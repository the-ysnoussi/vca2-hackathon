import Link from "next/link";
import { Suspense } from "react";
import { FinishLesson } from "@/components/lesson/FinishLesson";
import { IS_MVP, withBase } from "@/lib/base";
import { LessonValidated } from "@/components/mvp/LessonValidated";
import { PrepareLessonForm } from "@/components/lesson/PrepareLessonForm";
import { stepArt } from "@/components/lesson/art";
import styles from "@/components/lesson/lesson.module.css";
import { LessonSession } from "@/components/session/LessonSession";
import type { SessionActions } from "@/components/session/types";
import { requireAccess } from "@/lib/auth";
import { getStore } from "@/lib/data";
import { EngineError, getRoadmapForUser } from "@/lib/engine";
import { getLessonSession } from "@/lib/engine/lesson-v2";
import {
  answerCheckAction,
  answerOpeningAction,
  prepareLessonAction,
  recordWorkAction,
  resetAction,
  submitFinalAction,
} from "./actions";

export const metadata = { title: "Ma leçon" };
// Drawing the map or writing a station can take a while; this lifts the platform limit for the server actions here.
export const maxDuration = 180;

type PageParams = {
  params: Promise<{ stepId: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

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

async function Lesson({ params }: PageParams) {
  const session = await requireAccess(["employee"]);
  const { stepId } = await params;

  let view;
  try {
    view = await getLessonSession(stepId, session);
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

  if (!view) {
    return (
      <div className={`enter ${styles.prepare}`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- painted skill object */}
        <img src={stepArt(stepId)} alt="" />
        <div className="eyebrow">Ma leçon</div>
        <h1 className="h-fell">Une leçon écrite pour toi</h1>
        <p>
          On dessine la carte de ta leçon à partir de ton poste, de tes tâches
          et des règles du cabinet : quelques stations, une à la fois, puis un
          exercice corrigé à la fin.
        </p>
        <PrepareLessonForm
          stepId={stepId}
          forUserId={null}
          action={prepareLessonAction}
          pendingText="La carte de ta leçon se dessine… (20 à 40 s)"
        />
      </div>
    );
  }

  const [roadmap, user] = await Promise.all([
    getRoadmapForUser(session.userId),
    getStore().getUser(session.userId),
  ]);
  const node = roadmap?.nodes.find((n) => n.id === stepId);
  const stepTitle = node?.title ?? view.map.objective;
  const actions: SessionActions = {
    answerOpening: answerOpeningAction.bind(null, stepId),
    recordWork: recordWorkAction.bind(null, stepId),
    answerCheck: answerCheckAction.bind(null, stepId),
    submitFinal: submitFinalAction.bind(null, stepId),
    reset: resetAction.bind(null, stepId),
  };

  return (
    <>
      <LessonSession
        view={view}
        learnerFirstName={user?.name.split(" ")[0] ?? ""}
        stepTitle={stepTitle}
        artSrc={stepArt(stepId)}
        actions={actions}
        tutorEndpoint={withBase("/api/tutor")}
        stepId={stepId}
      />
      {/* MVP: the course ends when the graded exercise passes; the demo shows the way out with a button */}
      {IS_MVP ? node?.status === "done" && <LessonValidated stepId={stepId} /> : <FinishLesson stepId={stepId} />}
    </>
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
