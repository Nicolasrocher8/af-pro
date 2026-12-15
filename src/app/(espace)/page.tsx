import Link from "next/link";
import { CompteARebours } from "@/components/compte-a-rebours";
import { Salutation } from "@/components/salutation";
import { CarteIndice } from "@/components/indice";
import { prochaine, type Echeance } from "@/lib/programme/echeances";
import { construireProgramme, jourParis, lundiDe } from "@/lib/programme/programme";
import { chargerStats } from "@/lib/stats/donnees";
import { estimerTempsPilotest } from "@/lib/stats/temps-pilotest";
import { salutation } from "@/lib/salutation/salutation";
import { getUtilisateur } from "@/lib/supabase/server";
import { AmisCarnet, type TableauAmis } from "./amis/amis";

const dateHeure = new Intl.DateTimeFormat("fr-FR", { dateStyle: "full", timeStyle: "short", timeZone: "Europe/Paris" });

export default async function Carnet() {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return null;
  const instant = new Date();
  const aujourdhui = jourParis(instant);
  const [profil, stats, echeances, faites, amis] = await Promise.all([
    supabase.from("profiles").select("prenom, seances_par_semaine, minutes_par_seance").eq("id", user.id).maybeSingle(),
    chargerStats(),
    supabase.from("echeances").select("id, etape, libelle, date_cible, nature, source_url").order("date_cible"),
    supabase.from("seances_faites").select("numero").eq("semaine", lundiDe(aujourdhui)),
    supabase.rpc("tableau_amis"),
  ]);
  const tableauAmis = amis.error ? null : amis.data as TableauAmis;
  const prenom = profil.data?.prenom ?? null;
  const premiereEpreuve = prochaine(
    ((echeances.data ?? []) as Echeance[]).filter((e) => e.etape === "psy0"),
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
  const tempsPilotest = estimerTempsPilotest(stats?.epreuves ?? []);

  return (
    <>
      <header className="flex flex-col gap-1">
        <Salutation texte={salutation(instant, prenom)} />
      </header>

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
                  Temps restant avant les PSY0 des Cadets Air France
                </h2>
                <p className="mt-1 text-xs leading-5 text-encre/70">
                  {dateHeure.format(new Date(premiereEpreuve.date_cible))}
                </p>
              </div>
            </div>
          </>
        ) : (
          <p className="text-sm text-encre">
            Ajoute la date de ta première épreuve PSY0 pour lancer le compte à rebours.{" "}
            <Link href="/programme#formulaire-echeance" className="text-vert underline underline-offset-2">
              Ajouter la date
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

      <section className="flex items-center gap-4 rounded-lg border border-filet bg-carte p-5 sm:p-6" aria-labelledby="titre-temps-pilotest">
        <div aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-full bg-jaune text-encre">
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </svg>
        </div>
        <div className="min-w-0">
          <h2 id="titre-temps-pilotest" className="text-sm font-bold tracking-wide text-doux uppercase">Temps d’entraînement estimé sur Pilotest</h2>
          <p className="mt-1 font-serif text-3xl font-semibold tabular-nums text-encre">{tempsPilotest.libelle}</p>
          <p className="mt-1 text-xs leading-5 text-doux">
            {tempsPilotest.tentatives === 0
              ? "Importe tes résultats Pilotest pour démarrer l’estimation."
              : `Calculé à partir de ${tempsPilotest.tentatives} séries importées. Durées publiées quand disponibles, 5 min provisoires pour les autres ; hors pauses et corrections.`}
          </p>
        </div>
      </section>

      {stats ? <CarteIndice indice={stats.indice} /> : null}

      <ul className="grid gap-3 sm:grid-cols-2">
        {[
          ["/resultats", "Résultats Pilotest", "Importer tes exports, suivre tes Stanines"],
          ["/programme", "Programme", "Séances de 10 à 25 minutes et tes échéances"],
          ["/cours", "Cours", "PSY0, PSY1, PSY2 et culture aéronautique"],
          ["/anglais", "Anglais", "Objectif B1 à C1, conversation et révisions espacées"],
        ].map(([href, titre, texte]) => (
          <li key={href}>
            <Link href={href} className="flex flex-col gap-1 rounded-lg border border-filet bg-carte p-4 hover:border-encre">
              <span className="font-serif text-lg font-medium">{titre}</span>
              <span className="text-sm text-doux">{texte}</span>
            </Link>
          </li>
        ))}
      </ul>

      <AmisCarnet tableau={tableauAmis} indisponible={!!amis.error} />
    </>
  );
}
