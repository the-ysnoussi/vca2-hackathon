import { Analyse } from '@/components/screens/Analyse';
import { FlowShell } from '@/components/shell/FlowShell';

export const metadata = { title: 'L’analyse · Halden & Rocher' };

export default function Page() {
  return (
    <FlowShell>
      <Analyse />
    </FlowShell>
  );
}
