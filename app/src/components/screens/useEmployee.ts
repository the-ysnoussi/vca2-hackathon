'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useHydrated, useSession } from '@/components/flow/session';

/**
 * The logged-in employee, or null while loading / redirecting.
 * No session (or an HR code) → login. `needRole` and no card chosen yet → the deck.
 */
export function useEmployee({ needRole = false } = {}) {
  const session = useSession();
  const hydrated = useHydrated();
  const router = useRouter();
  const ok = !!session && !session.person.hr && !!session.person.gender;
  const missingRole = ok && needRole && !session.role;

  useEffect(() => {
    if (!hydrated) return;
    if (!ok) router.replace('/connexion');
    else if (missingRole) router.replace('/cartes');
  }, [hydrated, ok, missingRole, router]);

  return ok && !missingRole ? session : null;
}
