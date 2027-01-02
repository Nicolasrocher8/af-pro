import type { Metadata } from "next";
import { EnteteRubrique, ListeFiches } from "@/components/fiches";
import Link from "next/link";
import { PastilleTermine } from "@/components/progression-cours";
import { EXERCICES_PSY0 } from "@/lib/contenus/psy0-exercices";
import { SchemaPsy0 } from "@/components/schema-psy0";

export const metadata: Metadata = { title: "PSY0" };

export default function CoursPsy0() {
  return (
    <section className="flex flex-col gap-6">
      <EnteteRubrique titre="PSY0">
        <p>Commence par les méthodes par aptitude, puis retrouve les fiches détaillées de chaque exercice d&apos;entraînement. Les noms et les formats ci-dessous suivent le catalogue de préparation Pilotest et peuvent évoluer : Air France ne publie pas la liste exacte des épreuves à l&apos;avance.</p>
      </EnteteRubrique>
      <section className="flex flex-col gap-4" aria-labelledby="exercices-psy0">
        <div className="flex flex-col gap-2">
          <h2 id="exercices-psy0" className="text-2xl">Méthodes par exercice</h2>
          <p className="max-w-prose text-sm leading-6 text-doux">12 mini-cours illustrés : comprendre la tâche, choisir une méthode, puis analyser ses erreurs. Les schémas sont originaux et servent à expliquer une stratégie, pas à reproduire une question du test.</p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {EXERCICES_PSY0.map((exercice, index) => (
            <li key={exercice.slug}>
              <Link href={`/cours/psy0/exercices/${exercice.slug}`} className="group flex h-full flex-col gap-3 rounded-xl border border-filet bg-carte p-4 transition hover:-translate-y-0.5 hover:border-bleu sm:p-5">
                <SchemaPsy0 exercice={exercice} compact />
                <span className="flex items-start justify-between gap-3">
                  <span className="flex flex-col gap-2">
                    <span className="text-xs font-bold tracking-wider text-ocre uppercase">{exercice.famille}</span>
                    <span className="text-lg font-bold leading-snug">{exercice.titre}</span>
                  </span>
                  <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-surligneur text-sm font-bold text-bleu">{String(index + 1).padStart(2, "0")}</span>
                </span>
                <span className="text-sm leading-6 text-doux">{exercice.resume}</span>
                <span className="mt-auto flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-bleu"><span className="group-hover:underline">Ouvrir la fiche →</span><PastilleTermine theme="psy0" slug={exercice.slug} /></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section className="flex flex-col gap-3" aria-labelledby="methodes-aptitude">
        <h2 id="methodes-aptitude" className="text-2xl">Cours par aptitude</h2>
        <ListeFiches rubrique="psy0" />
      </section>
    </section>
  );
}
