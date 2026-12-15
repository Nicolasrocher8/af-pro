import type { Metadata } from "next";
import Link from "next/link";
import { getUtilisateur } from "@/lib/supabase/server";
import {
  bornesRecapHebdomadaire,
  construireRecapHebdomadaire,
  estLundiISO,
  formaterTempsHebdomadaire,
  lundiDeSemaineParis,
  type ImportHebdomadaire,
  type TentativeHebdomadaire,
} from "@/lib/stats/recap-hebdomadaire";

export const metadata: Metadata = { title: "Récapitulatif de la semaine" };

const dateParis = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });

export default async function RecapHebdomadaire(props: { searchParams: Promise<{ semaine?: string | string[] }> }) {
  const { semaine: parametreSemaine } = await props.searchParams;
  const lundi = typeof parametreSemaine === "string" && estLundiISO(parametreSemaine)
    ? parametreSemaine
    : lundiDeSemaineParis(new Date());
  const bornes = bornesRecapHebdomadaire(lundi);
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user || !bornes) return null;

  const tentatives: TentativeHebdomadaire[] = [];
  for (let debut = 0; ; debut += 1000) {
    const { data, error } = await supabase
      .from("tentatives")
      .select("epreuve, stanine, faite_le")
      .gte("faite_le", bornes.debutPrecedent)
      .lt("faite_le", bornes.fin)
      .order("faite_le")
      .range(debut, debut + 999);
    if (error) throw new Error(error.message);
    tentatives.push(...(data ?? []));
    if (!data || data.length < 1000) break;
  }
  const { data: imports, error: erreurImport } = await supabase
    .from("imports")
    .select("created_at")
    .gte("created_at", bornes.debut)
    .lt("created_at", bornes.fin)
    .limit(1000);
  if (erreurImport) throw new Error(erreurImport.message);

  const recap = construireRecapHebdomadaire(lundi, tentatives, (imports ?? []) as ImportHebdomadaire[]);
  if (!recap) return null;
  const dimanche = new Date(new Date(bornes.fin).getTime() - 1);

  return (
    <>
      <header className="flex flex-col gap-2">
        <p className="text-xs font-semibold tracking-wider text-ocre uppercase">Débrief hebdomadaire</p>
        <h1 className="font-serif text-3xl font-medium sm:text-4xl">Ton récap de la semaine</h1>
        <p className="text-sm text-doux">Du {dateParis.format(new Date(bornes.debut))} au {dateParis.format(dimanche)} · point du dimanche à 18 h.</p>
      </header>

      {!recap.importRecent ? (
        <section className="flex flex-col gap-3 rounded-lg border border-filet bg-carte p-5">
          <h2 className="font-serif text-xl font-medium">Pas d&apos;export Pilotest récent</h2>
          <p className="text-sm leading-6 text-doux">Importe ton export de la semaine pour actualiser tes résultats et mesurer tes progrès.</p>
          <Link href="/resultats#import-pilotest" className="self-start text-sm font-semibold text-vert underline underline-offset-2">
            Importer mon export Pilotest
          </Link>
        </section>
      ) : null}

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3" aria-label="Bilan de la semaine">
        <div className="rounded-lg border border-filet bg-carte p-4">
          <p className="text-xs text-doux">Temps estimé sur Pilotest</p>
          <p className="mt-1 font-serif text-2xl font-medium">{formaterTempsHebdomadaire(recap.secondes)}</p>
        </div>
        <div className="rounded-lg border border-filet bg-carte p-4">
          <p className="text-xs text-doux">Tests réalisés</p>
          <p className="mt-1 font-serif text-2xl font-medium">{recap.tentatives}</p>
        </div>
        <div className="col-span-2 rounded-lg border border-filet bg-carte p-4 sm:col-span-1">
          <p className="text-xs text-doux">Épreuves en hausse</p>
          <p className="mt-1 font-serif text-2xl font-medium">{recap.epreuvesEnHausse.length}</p>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-serif text-xl font-medium">Ta progression</h2>
        {recap.epreuvesEnHausse.length ? (
          <ul className="flex flex-col divide-y divide-filet border-y border-filet">
            {recap.epreuvesEnHausse.map((epreuve) => (
              <li key={epreuve.epreuve} className="flex items-center justify-between gap-3 py-3">
                <span className="text-sm font-medium">{epreuve.epreuve}</span>
                <span className="shrink-0 text-sm font-semibold text-vert">+{epreuve.progression.toFixed(1)} Stanine</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm leading-6 text-doux">
            {recap.tentatives === 0
              ? "Aucun test Pilotest n’est enregistré sur cette période."
              : "Pas encore de hausse mesurable : une épreuve est comparée quand tu l’as travaillée cette semaine et la semaine précédente."}
          </p>
        )}
        <p className="text-xs leading-5 text-doux">Une hausse correspond à une moyenne de Stanine supérieure d&apos;au moins 0,5 à celle de la semaine précédente. Le temps est estimé à partir de la durée habituelle des épreuves.</p>
      </section>

      <Link href="/resultats" className="self-start text-sm font-semibold text-vert underline underline-offset-2">
        Voir tous mes résultats
      </Link>
    </>
  );
}
