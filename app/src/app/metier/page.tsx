import { Metier } from '@/components/screens/Metier';
import { FlowShell } from '@/components/shell/FlowShell';

export const metadata = { title: 'Ton métier · Halden & Rocher' };

export default function Page() {
  return (
    <FlowShell>
      <Metier />
    </FlowShell>
  );
}
