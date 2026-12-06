'use client';
import { useRouter } from 'next/navigation';
import { QUIZ_MARKETING } from '@/components/flow/assessment';
import { QuizView } from '@/components/screens/Quiz';
import { submitQuizAction } from '@/lib/mvp/actions';

/** The quiz for real: the answers go to the server, then the analysis reads them. */
export function MvpQuiz() {
  const router = useRouter();
  async function finish(answers: (number | number[] | null)[]) {
    const all = QUIZ_MARKETING.map((_, i) => answers[i] ?? null);
    const result = await submitQuizAction(all);
    if (!result.ok) return result.error;
    router.push('/analyse');
  }
  return <QuizView items={QUIZ_MARKETING} onFinish={finish} />;
}
