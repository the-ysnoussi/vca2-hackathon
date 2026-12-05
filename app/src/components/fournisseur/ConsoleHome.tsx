// placeholder: Lane A restyles
import Link from "next/link";

const TOOLS = [
  { href: "/fournisseur/entreprises", title: "Entreprises", text: "Objectifs, outils et workflows de chaque client." },
  { href: "/fournisseur/fil", title: "Publier dans le fil", text: "Une veille pour un métier, avec une nouvelle étape si besoin." },
  { href: "/fournisseur/carte", title: "Carte et leçons", text: "Ajouter des étapes et des leçons à la carte d'un métier." },
  { href: "/fournisseur/propositions", title: "Propositions de l'IA", text: "Les étapes que l'IA suggère d'après le fil de la semaine, à valider ou écarter." },
];

export function ConsoleHome() {
  return (
    <ul className="grid gap-3">
      {TOOLS.map((t) => (
        <li key={t.href}>
          <Link href={t.href} className="block rounded border p-4">
            <span className="block font-semibold">{t.title}</span>
            <span>{t.text}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
