import { Suspense } from "react";
import { SurveyForm } from "@/components/onboarding/SurveyForm";
import { requireAccess } from "@/lib/auth";
import { SURVEY_QUESTIONS } from "@/lib/engine/survey";
import { submitSurveyAction } from "./actions";
import { IS_MVP } from "@/lib/base";
import { Mvp, MvpToQuiz } from "@/components/mvp/pages";

export const metadata = { title: "Ton point de départ" };

async function Survey() {
  await requireAccess(["employee"]);
  return <SurveyForm questions={SURVEY_QUESTIONS} action={submitSurveyAction} />;
}

export default function OnboardingPage() {
  if (IS_MVP) return <Mvp><MvpToQuiz /></Mvp>;
  return (
    <main className="mx-auto w-full max-w-xl p-6">
      <h1 className="mb-2 text-2xl font-semibold">Faisons connaissance</h1>
      <p className="mb-6">Sept questions, moins de deux minutes. Elles servent à te proposer le bon point de départ.</p>
      <Suspense fallback={<p role="status">Chargement…</p>}>
        <Survey />
      </Suspense>
    </main>
  );
}
