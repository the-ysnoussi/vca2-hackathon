import { Login } from '@/components/screens/Login';
import { FlowShell } from '@/components/shell/FlowShell';
import { IS_MVP } from '@/lib/base';
import { Mvp, MvpHome } from '@/components/mvp/pages';

export const metadata = { title: 'Connexion · Pretia' };

export default function Page() {
  if (IS_MVP) return <FlowShell><Mvp><MvpHome /></Mvp></FlowShell>;
  return (
    <FlowShell>
      <Login />
    </FlowShell>
  );
}
