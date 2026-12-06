import { LEARNED, MAP_STEPS } from '@/components/flow/map-steps';
import { Bravo } from '@/components/screens/Bravo';
import { FlowShell } from '@/components/shell/FlowShell';

export const metadata = { title: 'Cours terminé · Pretia' };

export default function Page() {
  return (
    <FlowShell>
      <Bravo steps={MAP_STEPS} learned={LEARNED} />
    </FlowShell>
  );
}
