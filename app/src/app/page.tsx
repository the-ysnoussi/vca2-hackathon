import { Login } from "@/components/screens/Login";
import { FlowShell } from "@/components/shell/FlowShell";

export const metadata = { title: "Connexion · Halden & Rocher" };

// The front door: the access code opens the engine's session (Youssef, Sat 5 Dec: the jury logs in with a code).
export default function HomePage() {
  return (
    <FlowShell>
      <Login />
    </FlowShell>
  );
}
