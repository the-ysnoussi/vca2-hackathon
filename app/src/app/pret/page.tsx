import { MAP_STEPS } from '@/components/flow/map-steps';
import { Pret } from '@/components/screens/Pret';
import { FlowShell } from '@/components/shell/FlowShell';

export const metadata = { title: 'Ta première formation · Halden & Rocher' };

export default function Page() {
  return (
    <FlowShell>
      <Pret steps={MAP_STEPS} />
    </FlowShell>
  );
}
