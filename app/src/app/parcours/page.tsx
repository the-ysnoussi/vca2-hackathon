import { Path } from '@/components/screens/Path';
import { FlowShell } from '@/components/shell/FlowShell';

export const metadata = { title: 'Mon parcours · Halden & Rocher' };

export default function Page() {
  return (
    <FlowShell>
      <Path />
    </FlowShell>
  );
}
