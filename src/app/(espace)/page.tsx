import Link from "next/link";
import { CarnetHero } from "@/components/carnet-hero";
import { CompteARebours } from "@/components/compte-a-rebours";
import { tenueValide } from "@/lib/avatar/tenue";
import { teintValide } from "@/lib/avatar/teint";
import { Salutation } from "@/components/salutation";
import { CarteIndice } from "@/components/indice";
import { CarteTempsPilotest } from "@/components/temps-pilotest";
import { prochaine, type Echeance } from "@/lib/programme/echeances";
import { construireProgramme, jourParis, lundiDe } from "@/lib/programme/programme";
import { estSessionPsy0Choisie } from "@/lib/programme/sessions-psy0";
import { chargerStats } from "@/lib/stats/donnees";
import { salutation } from "@/lib/salutation/salutation";
import { getUtilisateur } from "@/lib/supabase/server";
import { AmisCarnet, type TableauAmis } from "./amis/amis";

const dateHeure = new Intl.DateTimeFormat("fr-FR", { dateStyle: "full", timeStyle: "short", timeZone: "Europe/Paris" });
const dateSeule = new Intl.DateTimeFormat("fr-FR", { dateStyle: "full", timeZone: "Europe/Paris" });

export default async function Carnet() {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return null;
  const instant = new Date();
  const aujourdhui = jourParis(instant);
  const [profil, stats, echeances, faites, amis, exercicesFetiches] = await Promise.all([
    supabase.from("profiles").select("prenom, seances_par_semaine, minutes_par_seance, avatar_pilote, avatar_pilote_teint, avatar_pilote_tenue").eq("id", user.id).maybeSingle(),
    chargerStats(),
    supabase.from("echeances").select("id, etape, libelle, date_cible, nature, source_url").order("date_cible"),
    supabase.from("seances_faites").select("numero").eq("semaine", lundiDe(aujourdhui)),
    supabase.rpc("tableau_amis"),
    supabase.rpc("exercices_fetiches_amis"),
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
  const programme = construireProgramme(
    stats?.epreuves ?? [],
    stats?.aDecouvrir ?? [],
    { seancesParSemaine: profil.data?.seances_par_semaine ?? 4, minutesParSeance: profil.data?.minutes_par_seance ?? 15 },
    new Set((faites.data ?? []).map((f) => f.numero as number)),
    aujourdhui,
  );
  const duJour = programme.seances.find((s) => !s.faite && s.jour === aujourdhui) ?? null;
  const restantes = programme.seances.filter((s) => !s.faite).length;
  const bulle = duJour
    ? `Aujourd'hui, ${duJour.minutes} minutes sur Pilotest : ${duJour.epreuves.map((e) => e.nom).join(", ")}. On décolle ?`
    : restantes === 0
      ? "Toutes tes séances de la semaine sont faites. Beau travail : profite de ta pause !"
      : `Pas de séance prévue aujourd'hui. Tu peux lire une fiche de cours, ou souffler : ${restantes} séance${restantes > 1 ? "s" : ""} t'attend${restantes > 1 ? "ent" : ""} cette semaine.`;

  return (
    <>
      <CarnetHero
        titre={<Salutation texte={salutation(instant, prenom)} />}
        bulle={<p>{bulle}</p>}
        pilote={profil.data?.avatar_pilote === "homme" ? "homme" : "femme"}
        teint={teintValide(profil.data?.avatar_pilote_teint)}
        pose={duJour ? "pointe" : restantes === 0 ? "bravo" : "coucou"}
        tenue={tenueValide(profil.data?.avatar_pilote_tenue)}
      />

      <section className="flex flex-col gap-4 rounded-lg border-0 bg-jaune p-5 sm:p-6" aria-labelledby="titre-compte-rebours">
        {premiereEpreuve ? (
          <>
            <CompteARebours cible={premiereEpreuve.date_cible} />
            <div className="flex items-center gap-3 border-t border-encre/15 pt-3">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-8 shrink-0 text-encre" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 3h12M6 21h12M7 3c0 3.5 2 6.2 5 9-3 2.8-5 5.5-5 9m10-18c0 3.5-2 6.2-5 9 3 2.8 5 5.5 5 9" />
                <path d="M9 7h6M9 17h6" />
              </svg>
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
            <Link href="/programme#echeances" className="text-vert underline underline-offset-2">
              Choisir ma session
            </Link>{" "}
          </p>
        )}
      </section>

      <Link href="/programme" className="flex flex-col gap-1 rounded-lg border-0 bg-bleu p-6 text-white hover:text-white hover:brightness-95">
        <span className="text-xs font-bold tracking-wider text-white/80 uppercase">Séance du jour</span>
        {duJour ? (
          <>
            <span className="font-serif text-xl">
              {duJour.minutes} min : {duJour.epreuves.map((e) => e.nom).join(", ")}
            </span>
            <span className="text-xs text-white/80">Sur Pilotest · coche-la dans Programme une fois faite</span>
          </>
        ) : (
          <span className="text-sm text-white/85">
            {restantes === 0
              ? "Toutes les séances de la semaine sont faites."
              : `Pas de séance prévue aujourd'hui · ${restantes} à venir cette semaine`}
          </span>
        )}
      </Link>

      {stats ? <CarteIndice indice={stats.indice} /> : null}

      <CarteTempsPilotest epreuves={stats?.epreuves ?? []} />

      <AmisCarnet tableau={tableauAmis} indisponible={!!amis.error} />
    </>
  );
}
