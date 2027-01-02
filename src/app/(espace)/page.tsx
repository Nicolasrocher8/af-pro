import Link from "next/link";
import { IconeProfil } from "@/components/icones-nav";
import { CompteARebours } from "@/components/compte-a-rebours";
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
      <header className="flex min-h-10 items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="inline-flex h-12 items-center gap-3 rounded-xl border border-filet/60 bg-white px-3" aria-label="Air France et Pilotest">
            <img src="https://upload.wikimedia.org/wikipedia/commons/4/44/Air_France_Logo.svg" alt="Air France" className="h-auto w-28 shrink-0" />
            <span aria-hidden="true" className="h-6 w-px bg-[#dedede]" />
            <img src="https://www.pilotest.com/images/selections/logopilotest.svg" alt="Pilotest" className="h-6 w-auto shrink-0" />
          </div>
          <p className="text-[0.68rem] font-bold tracking-[.16em] text-ocre uppercase">Mon carnet</p>
          <p role="heading" aria-level={1} className="mt-1 truncate text-xl font-bold tracking-tight sm:text-2xl">{salutation(instant, prenom)}</p>
        </div>
        <Link href="/profil" aria-label="Ouvrir mon profil" className="grid size-10 shrink-0 place-items-center rounded-full border border-filet bg-carte text-doux transition hover:border-bleu hover:text-bleu">
          <IconeProfil taille={20} />
        </Link>
      </header>

      <Link href="/programme" className="group flex flex-col gap-3 rounded-2xl bg-bleu p-5 text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <span className="min-w-0">
          <span className="block text-xs font-bold tracking-wider text-white/75 uppercase">Séance du jour</span>
          {duJour ? (
            <>
              <span className="mt-1 block font-serif text-xl font-semibold sm:text-2xl">{duJour.minutes} min · {duJour.epreuves.map((e) => e.nom).join(", ")}</span>
              <span className="mt-1 block text-sm text-white/80">Sur Pilotest · coche-la dans Programme une fois faite</span>
            </>
          ) : (
            <span className="mt-1 block text-sm text-white/85">
              {restantes === 0
                ? "Toutes les séances de la semaine sont faites."
                : `Pas de séance prévue aujourd'hui · ${restantes} à venir cette semaine`}
            </span>
          )}
        </span>
        <span aria-hidden="true" className="inline-flex min-h-10 shrink-0 items-center gap-2 self-start rounded-full bg-white px-4 text-sm font-bold text-bleu transition group-hover:gap-3 sm:self-auto">
          Ouvrir le Programme <span>→</span>
        </span>
      </Link>

      <Link href="/communaute" className="group flex items-center gap-4 rounded-3xl bg-bleu p-5 text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-6">
        <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full bg-white/15 sm:size-14">
          <IconeProfil taille={27} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-bold tracking-wider text-white/75 uppercase">Entraîne-toi à plusieurs</span>
          <span className="mt-1 block font-serif text-xl font-semibold sm:text-2xl">Retrouve la communauté</span>
          <span className="mt-1 block text-sm leading-5 text-white/85">Retrouve tes amis et compare vos indices de préparation.</span>
        </span>
        <span aria-hidden="true" className="shrink-0 text-2xl font-bold transition-transform group-hover:translate-x-1">→</span>
      </Link>

      <section className="flex flex-col gap-4 rounded-lg border-0 bg-jaune p-5 sm:p-6" aria-labelledby="titre-compte-rebours">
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
            <Link href="/programme#echeances" className="text-vert underline underline-offset-2">
              Choisir ma session
            </Link>{" "}
          </p>
        )}
      </section>

      {stats ? <CarteIndice indice={stats.indice} /> : null}

      <CarteTempsPilotest epreuves={stats?.epreuves ?? []} />

      <AmisCarnet tableau={tableauAmis} indisponible={!!amis.error} />
    </>
  );
}
