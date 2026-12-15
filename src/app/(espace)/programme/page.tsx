import type { Metadata } from "next";
import Link from "next/link";
import { ETAPES, NATURES, versChampParis, type Echeance } from "@/lib/programme/echeances";
import { construireProgramme, jourParis } from "@/lib/programme/programme";
import { chargerStats } from "@/lib/stats/donnees";
import { getUtilisateur } from "@/lib/supabase/server";
import { supprimerEcheance } from "./actions";
import { FormulaireEcheance, FormulaireReglages } from "./formulaires";
import { Seances } from "./seances";

export const metadata: Metadata = { title: "Programme" };

const dateHeure = new Intl.DateTimeFormat("fr-FR", { dateStyle: "full", timeStyle: "short", timeZone: "Europe/Paris" });
const jourCourt = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", timeZone: "UTC" });

export default async function Programme({ searchParams }: PageProps<"/programme">) {
  const { modifier } = await searchParams;
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return null;

  const instant = new Date();
  const aujourdhui = jourParis(instant);
  const [stats, profil, echeances] = await Promise.all([
    chargerStats(),
    supabase.from("profiles").select("seances_par_semaine, minutes_par_seance").eq("id", user.id).maybeSingle(),
    supabase.from("echeances").select("id, etape, libelle, date_cible, nature, source_url").order("date_cible"),
  ]);
  const reglages = {
    seancesParSemaine: profil.data?.seances_par_semaine ?? 4,
    minutesParSeance: profil.data?.minutes_par_seance ?? 15,
  };
  const lundi = construireProgramme([], [], reglages, new Set(), aujourdhui).semaine;
  const [faites, planifiees] = await Promise.all([
    supabase.from("seances_faites").select("numero").eq("semaine", lundi),
    supabase.from("seances_planifiees").select("numero, jour").eq("semaine", lundi),
  ]);
  const joursPersonnalises = new Map((planifiees.data ?? []).map((s) => [s.numero as number, s.jour as string]));
  const programme = construireProgramme(
    stats?.epreuves ?? [],
    stats?.aDecouvrir ?? [],
    reglages,
    new Set((faites.data ?? []).map((f) => f.numero as number)),
    aujourdhui,
    joursPersonnalises,
  );
  const nbFaites = programme.seances.filter((s) => s.faite).length;
  const liste = (echeances.data ?? []) as Echeance[];
  const aModifier = typeof modifier === "string" ? (liste.find((e) => e.id === modifier) ?? null) : null;
  const maintenant = instant.getTime();

  return (
    <>
      <header className="flex flex-col gap-2">
        <h1 className="font-serif text-3xl font-medium sm:text-4xl">Programme de la semaine</h1>
        <p className="text-sm text-doux">
          Semaine du {jourCourt.format(new Date(`${programme.semaine}T12:00:00Z`))} · {nbFaites} séance{nbFaites > 1 ? "s" : ""} faite
          {nbFaites > 1 ? "s" : ""} sur {programme.seances.length}
        </p>
      </header>

      <section className="flex flex-col gap-4">
        <p className="text-sm leading-5">
          Des suggestions, pas des obligations : fais les séances dans l&apos;ordre que tu veux. Une séance sautée est
          simplement reproposée plus tard dans la semaine. Chaque séance se fait sur Pilotest, avec autant de tentatives
          que la durée le permet.
        </p>
        <Seances semaine={programme.semaine} seances={programme.seances} aujourdhui={aujourdhui} />
        <p className="text-xs leading-5 text-doux">
          Construit à partir de tes résultats : les épreuves les plus basses ou en baisse reviennent plus souvent, les
          aptitudes pas encore travaillées sont proposées. Il se met à jour après chaque import.
        </p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-serif text-2xl font-medium">Mes disponibilités</h2>
        <FormulaireReglages seances={reglages.seancesParSemaine} minutes={reglages.minutesParSeance} />
      </section>

      <section className="flex flex-col gap-4" id="echeances">
        <div className="flex flex-col gap-1">
          <h2 className="font-serif text-2xl font-medium">Mes échéances</h2>
          <p className="text-sm text-doux">
            Les dates que tu saisis toi-même. AF Pro ne pré-remplit aucune date de sélection.
          </p>
        </div>
        {liste.length ? (
          <ul className="flex flex-col divide-y divide-filet border-y border-filet">
            {liste.map((e) => {
              const passee = new Date(e.date_cible).getTime() <= maintenant;
              return (
                <li key={e.id} className="flex flex-col gap-1 py-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <span className={`font-serif text-lg ${passee ? "text-doux" : ""}`}>{e.libelle}</span>
                    <span className="text-xs text-doux">{ETAPES[e.etape]}</span>
                  </div>
                  <span className="text-sm">{dateHeure.format(new Date(e.date_cible))}</span>
                  <span className="text-xs text-doux">
                    {NATURES[e.nature]}
                    {e.source_url ? (
                      <>
                        {" · "}
                        <a href={e.source_url} target="_blank" rel="noopener noreferrer" className="text-vert underline underline-offset-2">
                          source
                        </a>
                      </>
                    ) : null}
                    {passee ? " · passée" : ""}
                  </span>
                  <div className="mt-1 flex gap-4 text-sm">
                    <Link href={`/programme?modifier=${e.id}#formulaire-echeance`} className="text-vert underline underline-offset-2">
                      Modifier
                    </Link>
                    <form action={supprimerEcheance}>
                      <input type="hidden" name="id" value={e.id} />
                      <button type="submit" className="text-doux underline underline-offset-2">
                        Supprimer
                      </button>
                    </form>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-sm text-doux">Aucune échéance pour l&apos;instant.</p>
        )}
        <div id="formulaire-echeance" className="flex flex-col gap-3 pt-2">
          <h3 className="font-serif text-xl font-medium">{aModifier ? "Modifier l'échéance" : "Ajouter une échéance"}</h3>
          <FormulaireEcheance echeance={aModifier} champDate={aModifier ? versChampParis(aModifier.date_cible) : ""} />
          {aModifier ? (
            <Link href="/programme#echeances" className="text-sm text-doux underline underline-offset-2">
              Annuler la modification
            </Link>
          ) : null}
        </div>
      </section>
    </>
  );
}
