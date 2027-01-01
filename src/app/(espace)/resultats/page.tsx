import type { Metadata } from "next";
import Link from "next/link";
import { Niveau, TendanceTexte, Tuile } from "@/components/stats";
import { chargerStats } from "@/lib/stats/donnees";
import { getUtilisateur } from "@/lib/supabase/server";
import { iaConfiguree } from "@/lib/analyse/ia";
import { redigerSansIA } from "@/lib/analyse/redaction";
import { analysable, construireResume, tendanceFactuelle } from "@/lib/analyse/resume";
import { AnalyseAuto } from "./analyse-auto";
import { AnalyseIA, type AnalyseEnregistree } from "./analyse";
import { ImportPilotest } from "./import";
import { CalendrierImports } from "@/components/calendrier-imports";
import { CalendrierEntrainement } from "@/components/calendrier-entrainement";
import { EvolutionResultats } from "@/components/evolution-resultats";
import { compterMedaillesObtenues, construireSeriesMedailles, TOTAL_MEDAILLES } from "@/lib/stats/medailles";

export const metadata: Metadata = { title: "Résultats" };

const dateHeure = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Paris" });
const jourCourt = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", timeZone: "Europe/Paris" });
const moisParis = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", timeZone: "Europe/Paris" });

function cleMoisParis(date: Date) {
  const pieces = Object.fromEntries(moisParis.formatToParts(date).map((part) => [part.type, part.value]));
  return `${pieces.year}-${pieces.month}`;
}

type Rejet = { ligne: number; raison: string };

const EMOJI_APTITUDE: Record<string, string> = {
  "vision-spatiale": "📐",
  "memoire-travail": "🧠",
  attention: "👁️",
  "raisonnement-numerique": "🧮",
  verbal: "💬",
  psychomotricite: "🎮",
  "culture-aero": "✈️",
  anglais: "🇬🇧",
  "non-classee": "🧩",
};

const EMOJI_EPREUVE: Record<string, string> = {
  "objets 3d": "📦",
  "cubes 2d 3d psy0 air france": "🧊",
  "memory 2 back couleurs": "🧠",
  "m2 back numerique": "🔢",
  "memoire de travail i": "💭",
  "pair ou impair": "⚖️",
  "formes et couleurs": "🎨",
  billes: "🟠",
  "grilles de calculs": "📊",
  "calcul mental 1": "➗",
  "boites a mots": "🗃️",
  "mots en etoile": "⭐",
  "lecture de textes": "📖",
  "psychomoteur psy0 af cadet": "🕹️",
  "pilapt suivi ils": "🛬",
  airways: "🛫",
  "culture aeronautique psy0 cadets air france": "🛩️",
  "anglais preselection cadets air france": "🗣️",
  "formes glissees ii": "🔀",
};

function emojiEpreuve(nom: string) {
  const n = nom
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  const emoji = EMOJI_EPREUVE[n];
  if (emoji) return emoji;
  if (n.includes("anglais")) return "🗣️";
  if (n.includes("culture") || n.includes("aero") || n.includes("aviat")) return "🛩️";
  if (n.includes("memoire") || n.includes("memory")) return "💭";
  if (n.includes("spatial") || n.includes("cube") || n.includes("3d") || n.includes("rotation")) return "📐";
  if (n.includes("calcul") || n.includes("numerique") || n.includes("domino")) return "➗";
  if (n.includes("verbal") || n.includes("mot") || n.includes("texte")) return "📖";
  if (n.includes("psychomoteur") || n.includes("coordination")) return "🕹️";
  if (n.includes("attention") || n.includes("vitesse") || n.includes("pair")) return "👁️";
  return "🧩";
}

export default async function Resultats() {
  const { supabase, user } = await getUtilisateur();
  const [stats, imports, analyse] =
    supabase && user
      ? await Promise.all([
          chargerStats(),
          supabase
            .from("imports")
            .select("id, fichier_nom, lignes_lues, nouvelles, deja_importees, rejetees, identiques_dans_fichier, rejets, created_at")
            .order("created_at", { ascending: false })
            .limit(30),
          supabase
            .from("analyses")
            .select("created_at, tentatives, bilan, priorites")
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle(),
        ])
      : [null, null, null];
  const derniereAnalyse = (analyse?.data as AnalyseEnregistree | null) ?? null;
  const g = stats?.global;
  const vide = !g || g.tentatives === 0;
  const medaillesObtenues = compterMedaillesObtenues(construireSeriesMedailles(stats));

  return (
    <>
      <header className="flex flex-col gap-2">
        <h1 className="font-serif text-3xl font-medium sm:text-4xl">Résultats Pilotest</h1>
        {vide ? <p className="text-sm text-doux">Aucun exercice réalisé pour l&apos;instant : importe ton premier export.</p> : null}
      </header>

      <Link href="/resultats/medailles" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-filet bg-carte p-4 transition hover:border-vert/50 hover:bg-surligneur">
        <div>
          <h2 className="font-serif text-xl font-medium">Mes médailles</h2>
          <p className="mt-1 text-sm text-doux">Des jalons pour suivre ta préparation et ta régularité.</p>
        </div>
        <span className="rounded-full bg-surligneur px-3 py-1 text-sm font-semibold">{medaillesObtenues} / {TOTAL_MEDAILLES} obtenues</span>
      </Link>

      {!vide ? (
        <>
          <EvolutionResultats
            jours={stats.calendrier}
            tentatives={stats.epreuves.flatMap((epreuve) => epreuve.serie)}
          />
          <section aria-label="Vue d'ensemble" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Tuile libelle="Exercices réalisés" valeur={String(g.tentatives)} detail={`${g.tentatives30j} sur les 30 derniers jours`} />
            <Tuile libelle="Épreuves mesurées" valeur={`${g.epreuvesMesurees}/${g.epreuves}`} />
            <Tuile libelle="Semaines actives" valeur={`${g.semainesActives8}/8`} detail="sur les 8 dernières semaines" />
            <Tuile
              libelle="Dernier exercice réalisé"
              valeur={jourCourt.format(new Date(g.derniere!))}
              detail={new Date(g.derniere!).toLocaleDateString("fr-FR", { year: "numeric", timeZone: "Europe/Paris" })}
            />
          </section>

          <CalendrierEntrainement jours={stats.calendrier} moisCourant={cleMoisParis(new Date())} />

          {/* Sans clé d'IA (choix du 11 décembre 2026 : rester gratuit), l'appli rédige l'analyse elle-même. */}
          {iaConfiguree() ? (
            <AnalyseIA
              derniere={derniereAnalyse}
              disponible
              analysable={analysable(stats.epreuves)}
              nouvelles={derniereAnalyse?.tentatives !== g.tentatives}
              tendance={tendanceFactuelle(stats.epreuves)}
            />
          ) : (
            <AnalyseAuto
              tendance={tendanceFactuelle(stats.epreuves)}
              analyse={
                analysable(stats.epreuves)
                  ? redigerSansIA(construireResume(stats.epreuves, stats.aptitudes, g, stats.indice))
                  : null
              }
            />
          )}

          <section className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <h2 className="font-serif text-2xl font-medium">Par épreuve</h2>
              <p className="text-sm text-doux">
                Médiane des 5 dernières Stanines ; tendance par rapport aux 5 précédentes (écart d&apos;au moins 1 point).
              </p>
            </div>
            <ul className="flex flex-col divide-y divide-filet border-y border-filet">
              {stats.epreuves.map((e) => (
                <li key={e.epreuve}>
                  <Link
                    href={`/resultats/epreuve?nom=${encodeURIComponent(e.epreuve)}`}
                    className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3 hover:bg-surligneur"
                  >
                    <div className="flex min-w-0 flex-col">
                      <span className="flex min-w-0 items-center gap-2"><span aria-hidden="true" className="shrink-0">{emojiEpreuve(e.epreuve)}</span><span className="truncate">{e.epreuve}</span></span>
                      <span className="text-xs text-doux">
                        {e.tentatives} exercice{e.tentatives > 1 ? "s" : ""} réalisé{e.tentatives > 1 ? "s" : ""} · meilleure {e.meilleureStanine} · <TendanceTexte e={e} />
                      </span>
                    </div>
                    <Niveau valeur={e.mediane5} n={e.tentatives} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <h2 className="font-serif text-2xl font-medium">Par aptitude</h2>
              <p className="text-sm text-doux">Moyenne des médianes sur les 5 derniers exercices réalisés pour chaque épreuve mesurée.</p>
            </div>
            <ul className="flex flex-col divide-y divide-filet border-y border-filet">
              {stats.aptitudes
                .filter((a) => a.tentatives > 0)
                .map((a) => (
                  <li key={a.id} className="grid grid-cols-[minmax(0,1fr)_7rem] items-center gap-3 py-3">
                    <div className="flex min-w-0 flex-col">
                      <span className="flex items-center gap-2 font-serif text-lg"><span aria-hidden="true" className="shrink-0">{EMOJI_APTITUDE[a.id] ?? "📚"}</span><span>{a.nom}</span></span>
                      <span className="text-xs text-doux">
                        {a.epreuves.length} épreuve{a.epreuves.length > 1 ? "s" : ""} · {a.tentatives} exercice{a.tentatives > 1 ? "s" : ""} réalisé{a.tentatives > 1 ? "s" : ""}
                        {a.epreuvesMesurees < a.epreuves.length ? ` · ${a.epreuvesMesurees} mesurée(s)` : ""}
                      </span>
                    </div>
                    <div className="w-28 text-right"><Niveau valeur={a.niveau} /></div>
                  </li>
                ))}
            </ul>
            {stats.aptitudes.some((a) => a.tentatives === 0 && a.id !== "non-classee") ? (
              <p className="text-xs text-doux">
                Pas encore travaillé :{" "}
                {stats.aptitudes
                  .filter((a) => a.tentatives === 0)
                  .map((a) => a.nom)
                  .join(", ")}
                .
              </p>
            ) : null}
          </section>

        </>
      ) : null}

      <CalendrierImports imports={(imports?.data ?? []) as { created_at: string }[]} />
      <div id="import-pilotest"><ImportPilotest /></div>

      <section className="flex flex-col gap-3">
        <h2 className="font-serif text-xl font-medium">Historique des imports</h2>
        {!imports?.data?.length ? (
          <p className="text-sm text-doux">Aucun import pour l&apos;instant.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-filet border-y border-filet">
            {imports.data.map((i) => {
              const rejets = (i.rejets as Rejet[]) ?? [];
              return (
                <li key={i.id} className="flex flex-col gap-1 py-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <span className="text-sm font-semibold">{dateHeure.format(new Date(i.created_at))}</span>
                    <span className="truncate text-xs text-doux">{i.fichier_nom}</span>
                  </div>
                  <p className="font-mono text-xs leading-5">
                    {i.lignes_lues} lues · <span className="text-vert">{i.nouvelles} nouvelles</span> · {i.deja_importees} déjà importées ·{" "}
                    {i.rejetees} rejetées
                    {i.identiques_dans_fichier ? ` · ${i.identiques_dans_fichier} identiques dans le fichier` : ""}
                  </p>
                  {rejets.length > 0 ? (
                    <details className="text-xs">
                      <summary className="cursor-pointer text-doux">Lignes rejetées</summary>
                      <ul className="mt-1 font-mono">
                        {rejets.slice(0, 50).map((r) => (
                          <li key={r.ligne}>
                            Ligne {r.ligne} : {r.raison}
                          </li>
                        ))}
                      </ul>
                    </details>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
