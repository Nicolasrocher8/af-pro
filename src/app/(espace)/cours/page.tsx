import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Cours" };

const COURS = [
  ["/cours/psy0", "PSY0", "Épreuves en ligne : comprendre les formats et s'organiser"],
  ["/cours/psy1", "PSY1", "Journée d'épreuves : déroulé et préparation"],
  ["/cours/psy2", "PSY2", "Entretien, inventaires de personnalité, épreuve de groupe"],
  ["/cours/culture", "Culture aéronautique", "Bibliothèque sourcée, avec niveau de fiabilité et date"],
] as const;

export default function Cours() {
  return (
    <section className="flex flex-col gap-6">
      <h1 className="font-serif text-3xl font-medium sm:text-4xl">Cours</h1>
      <ul className="flex flex-col divide-y divide-filet border-y border-filet">
        {COURS.map(([href, titre, texte]) => (
          <li key={href}>
            <Link href={href} className="flex flex-col gap-1 py-4 hover:bg-surligneur">
              <span className="font-serif text-xl font-medium">{titre}</span>
              <span className="text-sm text-doux">{texte}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
