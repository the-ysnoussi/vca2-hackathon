import { Analyse } from '@/components/screens/Analyse';
import { FlowShell } from '@/components/shell/FlowShell';
import { IS_MVP } from '@/lib/base';
import { Mvp, MvpAnalysePage } from '@/components/mvp/pages';

export const metadata = { title: 'L’analyse · Pretia' };

export default function Page() {
  if (IS_MVP) return <FlowShell><Mvp><MvpAnalysePage /></Mvp></FlowShell>;
  return (
    <FlowShell>
      <Analyse />
    </FlowShell>
  );
}
