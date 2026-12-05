"use client";
// placeholder: Lane A restyles
import Link from "next/link";

export function ErrorPanel({ reset }: { reset: () => void }) {
  return (
    <main className="p-6">
      <h1 className="text-xl font-semibold">Quelque chose s&apos;est mal passé</h1>
      <p className="my-3">Ce n&apos;est pas de ta faute. Réessaie, ou reviens à l&apos;accueil.</p>
      <div className="flex gap-3">
        <button type="button" onClick={reset} className="rounded border px-4 py-2">Réessayer</button>
        <Link href="/" className="rounded border px-4 py-2">Accueil</Link>
      </div>
    </main>
  );
}
