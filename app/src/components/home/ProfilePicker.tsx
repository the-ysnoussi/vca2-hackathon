// placeholder: Lane A restyles
import { signIn } from "@/lib/auth/actions";
import type { DemoProfile } from "@/lib/auth";
import { ACCESS_LABELS } from "../shared/labels";

export function ProfilePicker({ profiles }: { profiles: DemoProfile[] }) {
  if (profiles.length === 0) {
    return <p>Aucun profil de démonstration n&apos;est disponible pour le moment.</p>;
  }
  return (
    <ul className="grid gap-3">
      {profiles.map((p) => (
        <li key={p.id}>
          <form action={signIn.bind(null, p.id)}>
            <button type="submit" className="w-full rounded border p-4 text-left">
              <span className="block font-semibold">{p.name}</span>
              <span className="block text-sm">
                {[p.roleTitle, p.companyName].filter(Boolean).join(" · ") || "Plateforme"} · {ACCESS_LABELS[p.access]}
              </span>
            </button>
          </form>
        </li>
      ))}
    </ul>
  );
}
