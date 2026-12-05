import { Deck } from '@/components/screens/Deck';
import { FlowShell } from '@/components/shell/FlowShell';

export const metadata = { title: 'Choisis ta carte · Pretia' };

export default function Page() {
  return (
    <FlowShell>
      <Deck />
    </FlowShell>
  );
}
