import Link from "next/link";
import { fichesDe } from "@/lib/contenus/donnees";
import type { Rubrique } from "@/lib/contenus/fiche";
import { BadgePremium } from "./premium";
import { PastilleTermine } from "./progression-cours";

const NOM_NIVEAU = { N1: "officiel", N2: "témoignage", N3: "consensus", N4: "méthode MyCadet" } as const;

/** Liste des fiches d'une rubrique, avec le niveau de fiabilité de chacune. */
export async function ListeFiches({ rubrique }: { rubrique: Rubrique }) {
  const fiches = await fichesDe(rubrique);
  if (fiches.length === 0) return <p className="text-sm text-doux">Aucune fiche publiée pour l&apos;instant.</p>;
  return (
    <ul className="flex flex-col divide-y divide-filet border-y border-filet">
      {fiches.map((f) => (
        <li key={f.id}>
          <Link href={`/cours/fiche/${f.slug}`} className="flex flex-col gap-1 py-4 hover:bg-surligneur">
            <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-serif text-xl font-medium">{f.titre}</span>
              <span className="font-mono text-xs text-doux">
                {f.niveau_fiabilite} · {NOM_NIVEAU[f.niveau_fiabilite]}
              </span>
              {f.premium ? <BadgePremium /> : null}
              {rubrique === "psy2" || rubrique === "culture" ? <PastilleTermine theme={rubrique} slug={f.slug} /> : null}
              {f.publie ? null : <span className="text-xs font-semibold tracking-wider text-ocre uppercase">Brouillon</span>}
            </span>
            {f.resume ? <span className="text-sm text-doux">{f.resume}</span> : null}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function RetourCours() {
  return (
    <Link href="/cours" className="inline-flex min-h-11 w-fit items-center gap-2 rounded-full border border-filet bg-carte px-4 py-2 text-sm font-semibold text-bleu shadow-sm transition hover:-translate-y-0.5 hover:border-bleu hover:shadow-md">
      <span aria-hidden="true" className="text-lg leading-none">←</span> Tous les cours
    </Link>
  );
}

/** En-tête commun aux pages de rubrique. */
export function EnteteRubrique({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <header className="flex flex-col gap-3">
      <RetourCours />
      <h1 className="font-serif text-3xl font-medium leading-tight sm:text-4xl">{titre}</h1>
      <div className="max-w-prose text-base leading-7">{children}</div>
    </header>
  );
}
