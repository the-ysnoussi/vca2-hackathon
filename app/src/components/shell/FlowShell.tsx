import { Suspense, type ReactNode } from 'react';
import { Header } from './Header';
import { World } from './World';

/** Shell of the first employee flow (code login, deck, bilan, result, path): landscape + header. */
export function FlowShell({ children }: { children: ReactNode }) {
  return (
    <>
      <Suspense fallback={null}>
        <World />
        <Header />
      </Suspense>
      <main className="relative z-[2]">{children}</main>
    </>
  );
}
