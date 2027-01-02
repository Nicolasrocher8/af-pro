import type { Metadata } from "next";
import { EnteteRubrique, ListeFiches } from "@/components/fiches";
import Link from "next/link";
import { PastilleTermine } from "@/components/progression-cours";
import { EXERCICES_PSY1 } from "@/lib/contenus/psy1-exercices";
import { SchemaPsy1 } from "@/components/schema-psy1";

export const metadata: Metadata = { title: "PSY1" };

export default function CoursPsy1() {
  return (
    <section className="flex flex-col gap-6">
      <EnteteRubrique titre="PSY1">
        <p>Air France annonce une journée de tests psychotechniques et psychomoteurs, mais ne publie pas à l&apos;avance leur liste détaillée. Ces fiches s&apos;appuient sur le catalogue Pilotest et le compte rendu de la session cadets d&apos;octobre 2026; le prochain programme peut évoluer.</p>
      </EnteteRubrique>
      <section className="flex flex-col gap-4" aria-labelledby="exercices-psy1">
        <div className="flex flex-col gap-2">
          <h2 id="exercices-psy1" className="text-2xl">Méthodes par exercice</h2>
          <p className="max-w-prose text-sm leading-6 text-doux">17 mini-cours pour comprendre les formats d&apos;entraînement, appliquer une méthode et analyser tes erreurs. Les nouveaux exercices et les retours de session sont signalés; ils ne garantissent pas le contenu d&apos;une prochaine sélection.</p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {EXERCICES_PSY1.map((exercice, index) => (
            <li key={exercice.slug}>
              <Link href={`/cours/psy1/exercices/${exercice.slug}`} className="group flex h-full flex-col gap-4 rounded-xl border border-filet bg-carte p-4 transition hover:-translate-y-0.5 hover:border-bleu sm:p-5">
                <SchemaPsy1 exercice={exercice} />
                <span className="flex items-start justify-between gap-3">
                  <span className="flex flex-col gap-2">
                    <span className="text-xs font-bold tracking-wider text-ocre uppercase">{exercice.famille}</span>
                    <span className="text-lg font-bold leading-snug">{exercice.titre}</span>
                  </span>
                  <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-surligneur text-sm font-bold text-bleu">{String(index + 1).padStart(2, "0")}</span>
                </span>
                <span className="text-sm leading-6 text-doux">{exercice.resume}</span>
                <span className="mt-auto flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-bleu"><span className="group-hover:underline">Ouvrir la fiche →</span><PastilleTermine theme="psy1" slug={exercice.slug} /></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section className="flex flex-col gap-3" aria-labelledby="fiches-psy1">
        <h2 id="fiches-psy1" className="text-2xl">Cours et repères PSY1</h2>
        <ListeFiches rubrique="psy1" />
      </section>
    </section>
  );
}
