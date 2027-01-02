import type { Metadata } from "next";
import { construireProgramme, jourParis } from "@/lib/programme/programme";
import { chargerStats } from "@/lib/stats/donnees";
import { getUtilisateur } from "@/lib/supabase/server";
import { FormulaireReglages } from "./formulaires";
import { Seances } from "./seances";
import { SeanceLibre } from "./seance-libre";
import { CatalogueEpreuves } from "./catalogue-epreuves";

export const metadata: Metadata = { title: "Programme" };

const jourCourt = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", timeZone: "UTC" });

export default async function Programme() {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return null;

  const instant = new Date();
  const aujourdhui = jourParis(instant);
  const [stats, profil] = await Promise.all([
    chargerStats(),
    supabase.from("profiles").select("seances_par_semaine, minutes_par_seance").eq("id", user.id).maybeSingle(),
  ]);
  const reglages = {
    seancesParSemaine: profil.data?.seances_par_semaine ?? 4,
    minutesParSeance: profil.data?.minutes_par_seance ?? 15,
  };
  const epreuvesProgramme = (stats?.epreuves ?? []).map(({ epreuve, aptitudeId, tentatives, mediane5, tendance }) => ({
    epreuve,
    aptitudeId,
    tentatives,
    mediane5,
    tendance,
  }));
  const aDecouvrir = stats?.aDecouvrir ?? [];
  const lundi = construireProgramme([], [], reglages, new Set(), aujourdhui).semaine;
  const [faites, planifiees] = await Promise.all([
    supabase.from("seances_faites").select("numero, faite_le").eq("semaine", lundi),
    supabase.from("seances_planifiees").select("numero, jour").eq("semaine", lundi),
  ]);
  const joursPersonnalises = new Map((planifiees.data ?? []).map((s) => [s.numero as number, s.jour as string]));
  const programme = construireProgramme(
    epreuvesProgramme,
    aDecouvrir,
    reglages,
    new Set((faites.data ?? []).map((f) => f.numero as number)),
    aujourdhui,
    joursPersonnalises,
    (faites.data ?? []).some((f) => jourParis(new Date(f.faite_le as string)) === aujourdhui),
  );
  const nbFaites = programme.seances.filter((s) => s.faite).length;
  return (
    <>
      <header className="flex flex-col gap-2">
        <h1 className="font-serif text-3xl font-medium sm:text-4xl">Mon programme</h1>
        <p className="text-sm text-doux">
          Deux façons de t&apos;entraîner : demande une séance quand tu as du temps, ou suis les repères souples de ta semaine.
        </p>
      </header>

      <SeanceLibre epreuves={epreuvesProgramme} aDecouvrir={aDecouvrir} aujourdhui={aujourdhui} />

      <section className="flex flex-col gap-4">
        <div>
          <h2 className="font-serif text-2xl font-medium">Mon rythme cette semaine</h2>
          <p className="mt-1 text-sm text-doux">
            Semaine du {jourCourt.format(new Date(`${programme.semaine}T12:00:00Z`))} · {nbFaites} séance{nbFaites > 1 ? "s" : ""} faite
            {nbFaites > 1 ? "s" : ""} sur {programme.seances.length}
          </p>
        </div>
        <p className="text-sm leading-5">
          Ces séances sont des repères, pas des rendez-vous : entraîne-toi quand tu peux, déplace-les ou ignore-les. Les jours
          sans séance sont des jours de repos proposés ; les séances non cochées restent proposées dans les jours disponibles.
        </p>
        <Seances semaine={programme.semaine} seances={programme.seances} aujourdhui={aujourdhui} />
        <p className="text-xs leading-5 text-doux">
          Construit à partir de tes résultats : les épreuves les plus basses ou en baisse reviennent plus souvent, les
          aptitudes pas encore travaillées sont proposées. Il se met à jour après chaque import.
        </p>
      </section>

      <CatalogueEpreuves />

      <section className="flex flex-col gap-3">
        <div>
          <h2 className="font-serif text-2xl font-medium">Mes disponibilités pour la semaine</h2>
          <p className="mt-1 text-sm text-doux">Ces réglages servent au programme hebdomadaire. La séance à la demande garde son propre choix de durée.</p>
        </div>
        <FormulaireReglages seances={reglages.seancesParSemaine} minutes={reglages.minutesParSeance} />
      </section>

    </>
  );
}
