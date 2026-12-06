import { Deck } from '@/components/screens/Deck';
import { FlowShell } from '@/components/shell/FlowShell';
import { IS_MVP } from '@/lib/base';
import { Mvp, MvpToQuiz } from '@/components/mvp/pages';

export const metadata = { title: 'Choisis ta carte · Pretia' };

export default function Page() {
  if (IS_MVP) return <FlowShell><Mvp><MvpToQuiz /></Mvp></FlowShell>;
  return (
    <FlowShell>
      <Deck />
    </FlowShell>
  );
}
