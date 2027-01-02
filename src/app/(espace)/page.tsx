import Link from "next/link";
import { CarnetHero } from "@/components/carnet-hero";
import { CompteARebours } from "@/components/compte-a-rebours";
import { Salutation } from "@/components/salutation";
import { CarteIndice } from "@/components/indice";
import { CarteTempsPilotest } from "@/components/temps-pilotest";
import { prochaine, type Echeance } from "@/lib/programme/echeances";
import { construireProgramme, jourParis, lundiDe } from "@/lib/programme/programme";
import { estSessionPsy0Choisie } from "@/lib/programme/sessions-psy0";
import { chargerStats } from "@/lib/stats/donnees";
import { salutation } from "@/lib/salutation/salutation";
import { getUtilisateur } from "@/lib/supabase/server";
import { SeanceAccueil } from "./seance-accueil";
import { AmisCarnet, type TableauAmis } from "./amis/amis";

const dateHeure = new Intl.DateTimeFormat("fr-FR", { dateStyle: "full", timeStyle: "short", timeZone: "Europe/Paris" });
const dateSeule = new Intl.DateTimeFormat("fr-FR", { dateStyle: "full", timeZone: "Europe/Paris" });

export default async function Carnet() {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return null;
  const instant = new Date();
  const aujourdhui = jourParis(instant);
  const [profil, stats, echeances, faites, amis, exercicesFetiches, planifiees] = await Promise.all([
    supabase.from("profiles").select("prenom, seances_par_semaine, minutes_par_seance").eq("id", user.id).maybeSingle(),
    chargerStats(),
    supabase.from("echeances").select("id, etape, libelle, date_cible, nature, source_url").order("date_cible"),
    supabase.from("seances_faites").select("numero, faite_le").eq("semaine", lundiDe(aujourdhui)).order("faite_le"),
    supabase.rpc("tableau_amis"),
    supabase.rpc("exercices_fetiches_amis"),
    supabase.from("seances_planifiees").select("numero, jour").eq("semaine", lundiDe(aujourdhui)),
  ]);
  const tableauAmisBase = amis.error ? null : amis.data as TableauAmis;
  const fetiches = exercicesFetiches.error ? [] : exercicesFetiches.data as { relation_id: string; epreuve: string }[];
  const epreuvesFetiches = new Map(fetiches.map((x) => [x.relation_id, x.epreuve]));
  const tableauAmis = tableauAmisBase ? {
    ...tableauAmisBase,
    classement: tableauAmisBase.classement.map((ligne) => ({
      ...ligne,
      exercice_fetiche: ligne.relation_id ? epreuvesFetiches.get(ligne.relation_id) ?? null : null,
    })),
  } : null;
  const prenom = profil.data?.prenom ?? null;
  const premiereEpreuve = prochaine(
    ((echeances.data ?? []) as Echeance[]).filter(estSessionPsy0Choisie),
    instant,
  );
  const faitesAujourdhui = (faites.data ?? [])
    .filter((f) => jourParis(new Date(f.faite_le as string)) === aujourdhui)
    .map((f) => f.numero as number);
  const programme = construireProgramme(
    stats?.epreuves ?? [],
    stats?.aDecouvrir ?? [],
    { seancesParSemaine: profil.data?.seances_par_semaine ?? 4, minutesParSeance: profil.data?.minutes_par_seance ?? 15 },
    new Set((faites.data ?? []).map((f) => f.numero as number)),
    aujourdhui,
    new Map((planifiees.data ?? []).map((s) => [s.numero as number, s.jour as string])),
    faitesAujourdhui.length > 0,
  );
  return (
    <>
      <CarnetHero
        titre={<Salutation texte={salutation(instant, prenom)} />}
      />

      <section className="compte-rebours-section flex flex-col gap-4 rounded-lg border-0 bg-jaune p-5 sm:p-6" aria-labelledby="titre-compte-rebours">
        {premiereEpreuve ? (
          <>
            <CompteARebours cible={premiereEpreuve.date_cible} />
            <div className="flex items-center gap-3 border-t border-encre/15 pt-3">
              <span aria-hidden="true" className="shrink-0 text-[1.75rem] leading-none">⏳</span>
              <div>
                <h2 id="titre-compte-rebours" className="text-sm font-bold tracking-wide text-encre uppercase">
                  {premiereEpreuve.nature === "personnelle" ? "Compte à rebours vers ta session PSY0 visée" : "Temps restant avant les PSY0 des Cadets Air France"}
                </h2>
                <p className="mt-1 text-xs leading-5 text-encre/70">
                  {premiereEpreuve.nature === "personnelle"
                    ? dateSeule.format(new Date(premiereEpreuve.date_cible))
                    : dateHeure.format(new Date(premiereEpreuve.date_cible))}
                </p>
              </div>
            </div>
          </>
        ) : (
          <p className="text-sm text-encre">
            Choisis la session PSY0 que tu vises dans ton programme pour lancer le compte à rebours.{" "}
            <Link href="/programme#echeances" className="compte-rebours-lien text-vert underline underline-offset-2">
              Choisir ma session
            </Link>{" "}
          </p>
        )}
      </section>

      <SeanceAccueil programme={programme} aujourdhui={aujourdhui} faitesAujourdhui={faitesAujourdhui} />

      {stats ? <CarteIndice indice={stats.indice} /> : null}

      <CarteTempsPilotest epreuves={stats?.epreuves ?? []} />

      <AmisCarnet tableau={tableauAmis} indisponible={!!amis.error} />
    </>
  );
}
