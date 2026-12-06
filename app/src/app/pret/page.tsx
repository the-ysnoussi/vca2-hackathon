import { MAP_STEPS } from '@/components/flow/map-steps';
import { Pret } from '@/components/screens/Pret';
import { FlowShell } from '@/components/shell/FlowShell';
import { IS_MVP } from '@/lib/base';
import { Mvp, MvpPretPage } from '@/components/mvp/pages';

export const metadata = { title: 'Ta première formation · Pretia' };

export default function Page() {
  if (IS_MVP) return <FlowShell><Mvp><MvpPretPage /></Mvp></FlowShell>;
  return (
    <FlowShell>
      <Pret steps={MAP_STEPS} />
    </FlowShell>
  );
}
