// placeholder: Lane A restyles
import Link from "next/link";
import type { User } from "@/lib/types";
import { ACCESS_LABELS } from "../shared/labels";

const COUNT_LABELS: Record<string, string> = {
  companies: "Entreprises",
  users: "Utilisateurs",
  feedItems: "Éléments du fil",
  steps: "Étapes",
  lessons: "Leçons",
};

const LINKS = [
  { href: "/app/fil", label: "Espace employé" },
  { href: "/rh", label: "Espace RH" },
  { href: "/fournisseur", label: "Console fournisseur" },
];

export function AdminOverview({ counts, users }: { counts: Record<string, number>; users: User[] }) {
  return (
    <div className="grid gap-8">
      <section>
        <h2 className="mb-2 font-semibold">En chiffres</h2>
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {Object.entries(counts).map(([key, value]) => (
            <div key={key} className="rounded border p-3">
              <dt className="text-sm">{COUNT_LABELS[key] ?? key}</dt>
              <dd className="text-xl font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section>
        <h2 className="mb-2 font-semibold">Accéder à un espace</h2>
        <ul className="flex flex-wrap gap-4">
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="underline">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="mb-2 font-semibold">Utilisateurs</h2>
        <table className="w-full text-left">
          <thead>
            <tr>
              <th scope="col">Nom</th>
              <th scope="col">E-mail</th>
              <th scope="col">Niveau d&apos;accès</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{ACCESS_LABELS[u.access]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
