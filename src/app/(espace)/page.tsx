import Link from "next/link";
import { CompteARebours } from "@/components/compte-a-rebours";
import { Salutation } from "@/components/salutation";
import { CarteIndice } from "@/components/indice";
import { NATURES, prochaine, type Echeance } from "@/lib/programme/echeances";
import { construireProgramme, jourParis, lundiDe } from "@/lib/programme/programme";
import { chargerStats } from "@/lib/stats/donnees";
import { salutation } from "@/lib/salutation/salutation";
import { getUtilisateur } from "@/lib/supabase/server";

const dateHeure = new Intl.DateTimeFormat("fr-FR", { dateStyle: "full", timeStyle: "short", timeZone: "Europe/Paris" });

export default async function Carnet() {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return null;
  const instant = new Date();
  const aujourdhui = jourParis(instant);
  const [profil, stats, echeances, faites] = await Promise.all([
    supabase.from("profiles").select("prenom, seances_par_semaine, minutes_par_seance").eq("id", user.id).maybeSingle(),
    chargerStats(),
    supabase.from("echeances").select("id, etape, libelle, date_cible, nature, source_url").order("date_cible"),
    supabase.from("seances_faites").select("numero").eq("semaine", lundiDe(aujourdhui)),
  ]);
  const prenom = profil.data?.prenom ?? null;
  const suivante = prochaine((echeances.data ?? []) as Echeance[], instant);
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
      <header className="flex flex-col gap-1">
        <Salutation texte={salutation(instant, prenom)} />
      </header>

      <section className="flex flex-col gap-3 rounded-lg border border-filet bg-carte p-5" aria-labelledby="titre-echeance">
        <h2 id="titre-echeance" className="text-xs font-semibold tracking-wider text-ocre uppercase">
          Prochaine échéance
        </h2>
        {suivante ? (
          <>
            <p className="font-serif text-xl">{suivante.libelle}</p>
            <CompteARebours cible={suivante.date_cible} />
            <p className="text-xs leading-5 text-doux">
              {dateHeure.format(new Date(suivante.date_cible))} · {NATURES[suivante.nature]}
              {suivante.source_url ? (
                <>
                  {" · "}
                  <a href={suivante.source_url} target="_blank" rel="noopener noreferrer" className="text-vert underline underline-offset-2">
                    source
                  </a>
                </>
              ) : null}
            </p>
          </>
        ) : (
          <p className="text-sm text-doux">
            Aucune échéance à venir.{" "}
            <Link href="/programme#formulaire-echeance" className="text-vert underline underline-offset-2">
              Ajoute une date
            </Link>{" "}
            pour voir le compte à rebours.
          </p>
        )}
      </section>

      <Link href="/programme" className="flex flex-col gap-1 rounded-lg border border-filet bg-carte p-5 hover:border-encre">
        <span className="text-xs font-semibold tracking-wider text-ocre uppercase">Séance du jour</span>
        {duJour ? (
          <>
            <span className="font-serif text-xl">
              {duJour.minutes} min : {duJour.epreuves.map((e) => e.nom).join(", ")}
            </span>
            <span className="text-xs text-doux">Sur Pilotest · coche-la dans Programme une fois faite</span>
          </>
        ) : (
          <span className="text-sm text-doux">
            {restantes === 0
              ? "Toutes les séances de la semaine sont faites."
              : `Pas de séance prévue aujourd'hui · ${restantes} à venir cette semaine`}
          </span>
        )}
      </Link>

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
    </>
  );
}
