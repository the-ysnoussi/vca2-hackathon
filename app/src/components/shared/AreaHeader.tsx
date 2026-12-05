// placeholder: Lane A restyles
import Link from "next/link";
import { signOut } from "@/lib/auth/actions";

export function AreaHeader({ title, userName, backHref }: { title: string; userName?: string; backHref?: string }) {
  return (
    <header className="flex items-center justify-between gap-4 border-b p-4">
      <div className="flex items-center gap-4">
        {backHref ? <Link href={backHref}>Retour</Link> : null}
        <strong>{title}</strong>
      </div>
      <form action={signOut} className="flex items-center gap-3">
        {userName ? <span>{userName}</span> : null}
        <button type="submit" className="underline">Se déconnecter</button>
      </form>
    </header>
  );
}
