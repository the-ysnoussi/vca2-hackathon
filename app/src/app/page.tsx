import { Login } from "@/components/screens/Login";
import { FlowShell } from "@/components/shell/FlowShell";
import { IS_MVP } from '@/lib/base';
import { Mvp, MvpHome } from '@/components/mvp/pages';

export const metadata = { title: "Connexion · Halden & Rocher" };

// The front door: the access code opens the engine's session (Youssef, Sat 5 Dec: the jury logs in with a code).
export default function HomePage() {
  if (IS_MVP) return <FlowShell><Mvp><MvpHome /></Mvp></FlowShell>;
  return (
    <FlowShell>
      <Login />
    </FlowShell>
  );
}
