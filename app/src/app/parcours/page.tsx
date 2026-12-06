import { ACQUIRED, MAP_STEPS } from '@/components/flow/map-steps';
import { Parcours } from '@/components/screens/Parcours';
import { FlowShell } from '@/components/shell/FlowShell';
import { IS_MVP } from '@/lib/base';
import { Mvp, MvpParcoursPage } from '@/components/mvp/pages';

export const metadata = { title: 'Ton parcours · Pretia' };

export default function Page() {
  if (IS_MVP) return <FlowShell><Mvp><MvpParcoursPage /></Mvp></FlowShell>;
  return (
    <FlowShell>
      <Parcours steps={MAP_STEPS} acquired={ACQUIRED} />
    </FlowShell>
  );
}
