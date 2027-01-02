import Link from "next/link";
import { CarnetHero } from "@/components/carnet-hero";
import { CompteARebours } from "@/components/compte-a-rebours";
import { Salutation } from "@/components/salutation";
import { CarteIndice } from "@/components/indice";
import { CarteTempsPilotest } from "@/components/temps-pilotest";
import { prochaine, type Echeance } from "@/lib/programme/echeances";
import { lienPilotest } from "@/lib/programme/liens-pilotest";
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
    supabase.from("profiles").select("prenom, seances_par_semaine, minutes_par_seance").eq("id", user.id).maybeSingle(),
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

      <section className="flex flex-col gap-5 rounded-xl border border-filet bg-carte p-5 sm:p-6" aria-labelledby="titre-seance-accueil">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-[.14em] text-ocre uppercase">Ton entraînement</p>
            <h2 id="titre-seance-accueil" className="mt-1 font-serif text-2xl font-semibold">Séance du jour</h2>
            <p className="mt-1 text-sm text-doux">Les exercices prévus et leur accès direct sur Pilotest.</p>
          </div>
          {duJour ? (
            <div className="flex shrink-0 items-center gap-2 rounded-full bg-surligneur px-3 py-2 text-sm font-semibold text-encre" aria-label={`${duJour.minutes} minutes, ${duJour.epreuves.length} exercices`}>
              <span aria-hidden="true">◷</span> {duJour.minutes} min · {duJour.epreuves.length} exercice{duJour.epreuves.length === 1 ? "" : "s"}
            </div>
          ) : null}
        </div>

        {duJour?.epreuves.length ? (
          <ol className="grid gap-3 sm:grid-cols-2">
            {duJour.epreuves.map((epreuve, index) => {
              const lien = lienPilotest(epreuve.nom);
              return (
                <li key={`${epreuve.nom}-${index}`} className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-filet bg-papier/50">
                  {lien.image ? (
                    <img src={lien.image} alt={`Aperçu de l’exercice ${epreuve.nom}`} loading="lazy" className="aspect-[16/9] w-full bg-surligneur object-cover" />
                  ) : (
                    <div className="grid aspect-[16/9] place-items-center bg-surligneur text-3xl text-bleu" aria-hidden="true">✈</div>
                  )}
                  <div className="flex flex-1 flex-col items-start gap-2 p-4">
                    <p className="text-[.65rem] font-bold tracking-wider text-ocre uppercase">Exercice {index + 1}</p>
                    <h3 className="text-lg font-semibold leading-tight">{epreuve.nom}</h3>
                    <p className="text-xs leading-5 text-doux">{epreuve.pourquoi}</p>
                    <a href={lien.href} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-bleu px-4 py-2 text-sm font-semibold text-white transition hover:brightness-95">
                      {lien.action} <span aria-hidden="true">↗</span>
                    </a>
                  </div>
                </li>
              );
            })}
          </ol>
        ) : (
          <div className="flex flex-col items-start gap-3 rounded-lg bg-surligneur p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm leading-6 text-doux">
              {restantes === 0
                ? "Toutes les séances prévues cette semaine sont faites. Bien joué !"
                : `Pas de séance prévue aujourd’hui · ${restantes} séance${restantes === 1 ? "" : "s"} à venir cette semaine.`}
            </p>
            <Link href="/programme" className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-full border border-bleu/30 px-4 py-2 text-sm font-semibold text-bleu hover:bg-bleu/5">
              Voir mon programme <span aria-hidden="true" className="ml-2">→</span>
            </Link>
          </div>
        )}

        {duJour ? (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-filet pt-4">
            <p className="text-xs leading-5 text-doux">Après l’entraînement, coche cette séance dans ton programme pour garder ton suivi à jour.</p>
            <Link href="/programme" className="shrink-0 text-sm font-semibold text-bleu underline underline-offset-4">Ouvrir mon programme →</Link>
          </div>
        ) : null}
      </section>

      {stats ? <CarteIndice indice={stats.indice} /> : null}

      <CarteTempsPilotest epreuves={stats?.epreuves ?? []} />

      <AmisCarnet tableau={tableauAmis} indisponible={!!amis.error} />
    </>
  );
}
