import { Login } from '@/components/screens/Login';
import { FlowShell } from '@/components/shell/FlowShell';

export const metadata = { title: 'Connexion · Halden & Rocher' };

export default function Page() {
  return (
    <FlowShell>
      <Login />
    </FlowShell>
  );
}
