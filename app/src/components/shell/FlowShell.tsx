import { Suspense, type ReactNode } from 'react';
import { IS_MVP } from '@/lib/base';
import { getSession } from '@/lib/auth';
import { getStore } from '@/lib/data';
import { Header } from './Header';
import { World } from './World';

/** MVP: the header shows the signed-in employee from the server, never a demo profile left in the browser. */
async function MvpHeader() {
  const session = await getSession();
  const user = session ? await getStore().getUser(session.userId) : null;
  return <Header account={user ? { name: user.name } : null} />;
}

/** Shell of the first employee flow (code login, deck, bilan, result, path): landscape + header. */
export function FlowShell({ children }: { children: ReactNode }) {
  return (
    <>
      <Suspense fallback={null}>
        <World />
        {IS_MVP ? <MvpHeader /> : <Header />}
      </Suspense>
      <main className="relative z-[2]">{children}</main>
    </>
  );
}
