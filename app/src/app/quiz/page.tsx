import { Quiz } from '@/components/screens/Quiz';
import { FlowShell } from '@/components/shell/FlowShell';
import { IS_MVP } from '@/lib/base';
import { Mvp, MvpQuizPage } from '@/components/mvp/pages';

export const metadata = { title: 'Ton quiz · Pretia' };

export default function Page() {
  if (IS_MVP) return <FlowShell><Mvp><MvpQuizPage /></Mvp></FlowShell>;
  return (
    <FlowShell>
      <Quiz />
    </FlowShell>
  );
}
