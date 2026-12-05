import { Result } from '@/components/screens/Result';
import { FlowShell } from '@/components/shell/FlowShell';

export const metadata = { title: 'Ton bilan est prêt · Halden & Rocher' };

export default function Page() {
  return (
    <FlowShell>
      <Result />
    </FlowShell>
  );
}
