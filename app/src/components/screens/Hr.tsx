'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { logout, useHydrated, useSession } from '@/components/flow/session';

/** HR space: placeholder until the dashboard is designed. */
export function Hr() {
  const session = useSession();
  const hydrated = useHydrated();
  const router = useRouter();
  const ok = !!session?.person.hr;
  useEffect(() => {
    if (hydrated && !ok) router.replace('/');
  }, [hydrated, ok, router]);
  if (!ok) return null;
  return (
    <section className="enter" style={{ textAlign: 'center', padding: '90px 20px' }}>
      <div className="eyebrow" style={{ justifyContent: 'center' }}>Espace RH</div>
      <h1 className="h-fell">Bonjour {session.person.name.split(' ')[0]}</h1>
      <p className="lede">Le tableau de bord de l’équipe arrive bientôt.</p>
      <p style={{ marginTop: 28 }}>
        <button className="alt" onClick={() => { logout(); router.push('/'); }}>Se déconnecter</button>
      </p>
    </section>
  );
}
