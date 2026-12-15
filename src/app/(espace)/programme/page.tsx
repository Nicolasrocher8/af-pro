import type { Metadata } from "next";
import { type Echeance } from "@/lib/programme/echeances";
import { construireProgramme, jourParis } from "@/lib/programme/programme";
import { estSessionPsy0Choisie } from "@/lib/programme/sessions-psy0";
import { chargerStats } from "@/lib/stats/donnees";
import { getUtilisateur } from "@/lib/supabase/server";
import { FormulaireReglages, FormulaireSessionPsy0 } from "./formulaires";
import { Seances } from "./seances";

export const metadata: Metadata = { title: "Programme" };

const jourCourt = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", timeZone: "UTC" });

export default async function Programme() {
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
  const sessionChoisie = ((echeances.data ?? []) as Echeance[]).find(estSessionPsy0Choisie);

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
          <h2 className="font-serif text-2xl font-medium">Ma session PSY0</h2>
          <p className="text-sm text-doux">
            Choisis la session que tu vises parmi les dates proposées. AF Pro ne permet pas d&apos;ajouter d&apos;autres échéances.
          </p>
        </div>
        {sessionChoisie ? <p className="text-sm">Session actuelle : <strong>{sessionChoisie.libelle.replace("Session PSY0 visée · ", "")}</strong></p> : null}
        <FormulaireSessionPsy0 sessionChoisie={sessionChoisie?.date_cible.slice(0, 10) ?? ""} />
      </section>
    </>
  );
}
