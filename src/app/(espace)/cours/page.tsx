import type { Metadata } from "next";
import Link from "next/link";
import { ProgressionCours } from "@/components/progression-cours";

export const metadata: Metadata = { title: "Cours" };

const COURS = [
  {
    href: "/cours/psy0",
    titre: "PSY0",
    texte: "Épreuves en ligne : comprendre les formats et s'organiser",
    categorie: "Épreuves en ligne",
    image:
      "https://images.unsplash.com/photo-1713006616127-39b9c0ddaf26?auto=format&fit=crop&w=1600&q=80",
  },
  {
    href: "/cours/psy1",
    titre: "PSY1",
    texte: "Journée d'épreuves : déroulé et préparation",
    categorie: "Tests psychotechniques",
    image:
      "https://images.unsplash.com/photo-1721646907778-ee40a69414ef?auto=format&fit=crop&w=1000&q=80",
  },
  {
    href: "/cours/psy2",
    titre: "PSY2",
    texte: "Entretien, inventaires de personnalité, épreuve de groupe",
    categorie: "Entretien et recrutement",
    image:
      "https://images.unsplash.com/photo-1690264580544-43446f552c43?auto=format&fit=crop&w=1000&q=80",
  },
  {
    href: "/cours/culture",
    titre: "Culture aéronautique",
    texte: "Fiches sourcées pour mieux connaître le monde de l'aéronautique",
    categorie: "Le monde de l'aviation",
    image:
      "https://images.unsplash.com/photo-1741617804096-2359e67d49ae?auto=format&fit=crop&w=1000&q=80",
  },
] as const;

export default function Cours() {
  const [psy0, ...autresCours] = COURS;

  return (
    <section className="flex flex-col gap-7 sm:gap-9">
      <div>
        <h1 className="font-serif text-3xl font-medium sm:text-4xl">Cours</h1>
        <p className="mt-2 max-w-prose text-sm leading-6 text-doux">
          Prépare chaque étape des sélections à ton rythme.
        </p>
      </div>

      <ProgressionCours />

      <Link
        href={psy0.href}
        className="group relative isolate flex min-h-[19rem] overflow-hidden rounded-3xl bg-bleu text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg sm:min-h-[24rem]"
      >
        <img
          src={psy0.image}
          alt="Un candidat prépare ses épreuves sur ordinateur"
          className="absolute inset-0 -z-20 h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          fetchPriority="high"
        />
        <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-[#071936]/90 via-[#071936]/55 to-transparent" />
        <span className="flex max-w-xl flex-col justify-end gap-3 p-6 sm:p-9">
          <span className="text-xs font-bold tracking-[.16em] text-white/80 uppercase">{psy0.categorie}</span>
          <span className="font-serif text-4xl font-medium sm:text-5xl">{psy0.titre}</span>
          <span className="max-w-md text-sm leading-6 text-white/90 sm:text-base">{psy0.texte}</span>
          <span className="mt-2 inline-flex items-center gap-2 text-sm font-bold">
            Découvrir le cours <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
          </span>
        </span>
      </Link>

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {autresCours.map((cours) => (
          <li key={cours.href}>
            <Link
              href={cours.href}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-filet bg-carte transition hover:-translate-y-1 hover:border-bleu hover:shadow-lg"
            >
              <span className="relative block aspect-[16/10] overflow-hidden bg-surligneur">
                <img
                  src={cours.image}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#071936]/60 to-transparent" />
                <span className="absolute bottom-4 left-5 text-xs font-bold tracking-[.14em] text-white uppercase">{cours.categorie}</span>
              </span>
              <span className="flex flex-1 flex-col gap-2 p-5">
                <span className="font-serif text-2xl font-medium text-encre">{cours.titre}</span>
                <span className="text-sm leading-6 text-doux">{cours.texte}</span>
                <span className="mt-3 text-sm font-bold text-bleu group-hover:underline">Découvrir le cours →</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
