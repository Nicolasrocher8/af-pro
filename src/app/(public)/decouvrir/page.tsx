import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Préparer les sélections Cadets avec méthode",
  description:
    "AF Pro analyse tes résultats Pilotest, te donne trois priorités par semaine et des cours sourcés. Application indépendante, sans lien avec Air France.",
};

const POINTS = [
  ["Tes résultats Pilotest, enfin lisibles", "Importe le fichier que Pilotest te laisse exporter : AF Pro classe tes tentatives par épreuve et par aptitude, et montre ta progression. Il ne demande jamais ton mot de passe Pilotest."],
  ["Un indice de préparation honnête", "Il résume ton niveau, la couverture de tes aptitudes, ta régularité, ton anglais et ta culture aéronautique. Ce n'est pas une probabilité de réussite, et il dit toujours sur quoi il se fonde."],
  ["Trois priorités, pas plus", "Un programme de séances de 10 à 25 minutes, sans horaire imposé ni pénalité si tu sautes une semaine."],
  ["Des cours sourcés", "Chaque fiche indique sa source, sa date et son niveau de fiabilité, de N1 (officiel) à N4 (conseil de méthode). Un témoignage n'est jamais présenté comme officiel."],
  ["L'anglais et la culture aéronautique", "Test de niveau, vocabulaire de l'aviation en révisions espacées, écoute, oral, et quiz de culture corrigés."],
] as const;

const FAQ = [
  ["AF Pro propose-t-il des tests psychotechniques ?", "Non. Pour t'entraîner, utilise Pilotest ou les outils de ton choix ; AF Pro t'aide à comprendre tes résultats et à organiser ta préparation."],
  ["AF Pro est-il lié à Air France ?", "Non. AF Pro est une application indépendante, ni affiliée à Air France, ni approuvée par Air France. Les informations officielles qu'il cite viennent des pages publiques d'Air France, avec leur date."],
  ["Que contient la formule gratuite ?", "L'import Pilotest, tes résultats, ton indice, ton programme, tes échéances, les fiches officielles sur les épreuves, le test de niveau d'anglais et deux fiches de culture avec leur quiz."],
  ["Puis-je résilier quand je veux ?", "Oui, depuis ton profil, en quelques clics. Premium reste ouvert jusqu'à la fin de la période payée."],
] as const;

export default function Decouvrir() {
  return (
    <>
      <section className="flex flex-col gap-5">
        <h1 className="font-serif text-4xl font-medium leading-tight sm:text-5xl">Prépare les sélections Cadets avec méthode.</h1>
        <p className="max-w-prose text-lg leading-8">
          AF Pro transforme tes résultats Pilotest en priorités claires, et t&apos;accompagne sur les cours, l&apos;anglais
          et la culture aéronautique. Sans promesse de réussite : avec des sources.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/inscription" className="rounded-full bg-encre px-5 py-3 text-base font-semibold text-sur-encre">
            Créer un compte gratuit
          </Link>
          <Link href="/tarifs" className="rounded-full border border-encre px-5 py-3 text-base font-semibold">
            Voir les tarifs
          </Link>
        </div>
      </section>

      <section className="flex flex-col gap-6">
        {POINTS.map(([titre, texte]) => (
          <div key={titre} className="flex flex-col gap-1.5 border-t border-filet pt-5">
            <h2 className="font-serif text-2xl font-medium">{titre}</h2>
            <p className="max-w-prose text-base leading-7 text-doux">{texte}</p>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="font-serif text-2xl font-medium">Questions fréquentes</h2>
        {FAQ.map(([q, r]) => (
          <details key={q} className="rounded-lg border border-filet bg-carte p-4">
            <summary className="cursor-pointer text-base font-semibold">{q}</summary>
            <p className="mt-2 text-base leading-7 text-doux">{r}</p>
          </details>
        ))}
      </section>
    </>
  );
}
