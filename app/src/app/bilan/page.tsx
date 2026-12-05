import { Bilan } from '@/components/screens/Bilan';
import { FlowShell } from '@/components/shell/FlowShell';

export const metadata = { title: 'Ton bilan · Halden & Rocher' };

export default function Page() {
  return (
    <FlowShell>
      <Bilan />
    </FlowShell>
  );
}
