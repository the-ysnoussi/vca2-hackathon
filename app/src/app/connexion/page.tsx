import { Login } from '@/components/screens/Login';
import { FlowShell } from '@/components/shell/FlowShell';

export const metadata = { title: 'Connexion · Pretia' };

export default function Page() {
  return (
    <FlowShell>
      <Login />
    </FlowShell>
  );
}
