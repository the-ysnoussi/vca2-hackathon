import { Suspense } from "react";
import { ProfilePicker } from "@/components/home/ProfilePicker";
import { getDemoProfiles } from "@/lib/auth";

export const metadata = { title: "Choisis un profil" };

async function Profiles() {
  return <ProfilePicker profiles={await getDemoProfiles()} />;
}

export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-xl p-6">
      <h1 className="mb-2 text-2xl font-semibold">Qui es-tu aujourd&apos;hui ?</h1>
      <p className="mb-6">Choisis un profil de démonstration pour entrer dans la plateforme.</p>
      <Suspense fallback={<p role="status">Chargement des profils…</p>}>
        <Profiles />
      </Suspense>
    </main>
  );
}
