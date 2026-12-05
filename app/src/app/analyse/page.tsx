import { Analyse } from '@/components/screens/Analyse';
import { FlowShell } from '@/components/shell/FlowShell';

export const metadata = { title: 'L’analyse · Pretia' };

export default function Page() {
  return (
    <FlowShell>
      <Analyse />
    </FlowShell>
  );
}
