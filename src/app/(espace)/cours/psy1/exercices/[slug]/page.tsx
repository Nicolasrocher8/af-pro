import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SchemaPsy0 } from "@/components/schema-psy0";
import { MarquerCoursTermine } from "@/components/progression-cours";
import { BoutonEntrainement } from "@/components/bouton-entrainement";
import { EXERCICES_PSY1, exercicePsy1 } from "@/lib/contenus/psy1-exercices";

export function generateStaticParams() {
  return EXERCICES_PSY1.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const exercice = exercicePsy1((await params).slug);
  return { title: exercice ? `${exercice.titre} · PSY1` : "Méthode PSY1" };
}

export default async function PageExercicePsy1({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const exercice = exercicePsy1(slug);
  if (!exercice) notFound();
  const index = EXERCICES_PSY1.findIndex((item) => item.slug === slug);
  const precedent = EXERCICES_PSY1[index - 1];
  const suivant = EXERCICES_PSY1[index + 1];

  return (
    <article className="mx-auto flex w-full max-w-5xl flex-col gap-7">
      <header className="flex flex-col gap-3">
        <Link href="/cours/psy1" className="w-fit text-sm font-semibold text-doux underline underline-offset-2">← Tous les cours PSY1</Link>
        <p className="text-xs font-bold tracking-wider text-ocre uppercase">PSY1 · {exercice.famille}</p>
        <h1 className="max-w-4xl text-4xl leading-tight">{exercice.titre}</h1>
        <p className="max-w-3xl text-lg leading-7 text-doux">{exercice.resume}</p>
        {exercice.actualite ? <p className="max-w-prose rounded-lg bg-surligneur px-4 py-3 text-sm leading-6">À retenir · {exercice.actualite}</p> : null}
      </header>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(17rem,.8fr)]">
        <section className="flex flex-col gap-5 rounded-xl bg-carte p-5 sm:p-7" aria-labelledby="objectif">
          <div>
            <h2 id="objectif" className="text-2xl">Ce que tu entraînes</h2>
            <p className="mt-3 max-w-prose leading-7">{exercice.objectif}</p>
          </div>
          <div className="rounded-lg bg-surligneur p-4 text-sm leading-6">
            <h3 className="mb-1">Le format à connaître</h3>
            <p>{exercice.format}</p>
          </div>
          <SchemaPsy0 exercice={exercice} />
        </section>

        <aside className="flex flex-col gap-5">
          <section className="rounded-xl bg-carte p-5 sm:p-6" aria-labelledby="methode">
            <h2 id="methode" className="text-2xl">Ta méthode, étape par étape</h2>
            <ol className="mt-4 flex flex-col gap-4">
              {exercice.methode.map((etape, i) => <li key={etape} className="flex gap-3 text-sm leading-6"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-jaune text-xs font-extrabold">{i + 1}</span><span>{etape}</span></li>)}
            </ol>
          </section>
          <section className="rounded-xl bg-carte p-5 sm:p-6" aria-labelledby="erreurs">
            <h2 id="erreurs" className="text-xl">Les pièges à surveiller</h2>
            <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 text-sm leading-6">
              {exercice.pieges.map((piege) => <li key={piege}>{piege}</li>)}
            </ul>
          </section>
        </aside>
      </div>

      <section className="grid gap-4 md:grid-cols-2" aria-label="Plan d'entraînement et exercice pratique">
        <div className="rounded-xl border border-filet bg-carte p-5 sm:p-6">
          <h2 className="text-xl">Comment progresser</h2>
          <ol className="mt-3 flex list-decimal flex-col gap-2 pl-5 text-sm leading-6">
            {exercice.entrainement.map((conseil) => <li key={conseil}>{conseil}</li>)}
          </ol>
        </div>
        <div className="flex flex-col justify-between gap-5 rounded-xl bg-jaune p-5 sm:p-6">
          <div>
            <p className="text-xs font-bold tracking-wider uppercase">À essayer maintenant</p>
            <p className="mt-3 text-lg font-bold leading-7">{exercice.miniDefi}</p>
          </div>
          <div className="border-t border-encre/15 pt-4">
            <h3 className="text-sm">Mesure ta progression</h3>
            <p className="mt-1 text-sm leading-6">{exercice.mesure}</p>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-filet bg-carte p-5 sm:p-6" aria-labelledby="sources">
        <h2 id="sources" className="text-lg">Sources et limites</h2>
        <p className="mt-2 max-w-prose text-sm leading-6 text-doux">Air France ne publie pas la liste détaillée de ses tests à l&apos;avance. Les formats décrits proviennent du catalogue de préparation Pilotest et, pour les nouveautés, du compte rendu de la session cadets d&apos;octobre 2026. Les conseils sont des méthodes d&apos;entraînement MyCadet. Le programme, l&apos;ordre, les consignes et le barème de la prochaine session peuvent différer; le jour J, les instructions affichées font foi.</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <BoutonEntrainement theme="psy1" slug={slug} source={exercice.source} />
          <a href={exercice.source} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-doux underline underline-offset-2">Voir la source ↗</a>
          <a href="https://corporate.airfrance.com/fr/pilote-de-ligne" target="_blank" rel="noopener noreferrer" className="text-bleu underline underline-offset-2">Sélection pilote Air France ↗</a>
        </div>
      </section>

      <nav className="grid gap-3 border-t border-filet pt-5 sm:grid-cols-2" aria-label="Navigation entre les fiches">
        {precedent ? <Link href={`/cours/psy1/exercices/${precedent.slug}`} className="rounded-lg bg-carte p-4 text-sm"><span className="block text-xs text-doux">← Fiche précédente</span><span className="mt-1 block font-bold">{precedent.titre}</span></Link> : <span />}
        {suivant ? <Link href={`/cours/psy1/exercices/${suivant.slug}`} className="rounded-lg bg-carte p-4 text-right text-sm"><span className="block text-xs text-doux">Fiche suivante →</span><span className="mt-1 block font-bold">{suivant.titre}</span></Link> : null}
      </nav>
      <MarquerCoursTermine theme="psy1" slug={slug} />
    </article>
  );
}
