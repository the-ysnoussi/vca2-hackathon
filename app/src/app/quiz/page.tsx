import { Quiz } from '@/components/screens/Quiz';
import { FlowShell } from '@/components/shell/FlowShell';

export const metadata = { title: 'Ton quiz · Halden & Rocher' };

export default function Page() {
  return (
    <FlowShell>
      <Quiz />
    </FlowShell>
  );
}
