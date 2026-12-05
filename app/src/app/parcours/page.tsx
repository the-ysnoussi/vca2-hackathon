import { ACQUIRED, MAP_STEPS } from '@/components/flow/map-steps';
import { Parcours } from '@/components/screens/Parcours';
import { FlowShell } from '@/components/shell/FlowShell';

export const metadata = { title: 'Ton parcours · Halden & Rocher' };

export default function Page() {
  return (
    <FlowShell>
      <Parcours steps={MAP_STEPS} acquired={ACQUIRED} />
    </FlowShell>
  );
}
