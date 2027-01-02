import Link from "next/link";
import { CalendrierEntrainement } from "@/components/calendrier-entrainement";
import { CalendrierImports } from "@/components/calendrier-imports";
import { EvolutionResultats } from "@/components/evolution-resultats";
import { TendanceTexte, nombre } from "@/components/stats";
import { PositionStanine } from "@/components/position-stanine";
import { AnalyseAuto } from "./analyse-auto";
import { AnalyseIA, type AnalyseEnregistree } from "./analyse";
import { ImportPilotest } from "./import";
import { iaConfiguree } from "@/lib/analyse/ia";
import { redigerSansIA } from "@/lib/analyse/redaction";
import { analysable, construireResume, tendanceFactuelle } from "@/lib/analyse/resume";
import { estimerTempsPilotest } from "@/lib/stats/temps-pilotest";
import { compterMedaillesObtenues, construireSeriesMedailles, TOTAL_MEDAILLES } from "@/lib/stats/medailles";
import type { chargerStats } from "@/lib/stats/donnees";

type Stats = NonNullable<Awaited<ReturnType<typeof chargerStats>>>;
type ImportLigne = { id: string; fichier_nom: string; lignes_lues: number; nouvelles: number; deja_importees: number; rejetees: number; identiques_dans_fichier: number; rejets: unknown; created_at: string };

function LogoAirFrance() {
  return <img src="https://upload.wikimedia.org/wikipedia/commons/4/44/Air_France_Logo.svg" alt="Air France" className="h-10 w-24 rounded-lg border border-filet/60 bg-white p-1.5 object-contain" />;
}

const dateLongue = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeZone: "Europe/Paris" });
const dateHeure = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Paris" });
const moisParis = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", timeZone: "Europe/Paris" });

function cleMois(date: Date) {
  const pieces = Object.fromEntries(moisParis.formatToParts(date).map((part) => [part.type, part.value]));
  return `${pieces.year}-${pieces.month}`;
}

function duree(secondes: number) {
  const minutes = Math.round(secondes / 60);
  const heures = Math.floor(minutes / 60);
  return heures ? `${heures} h ${String(minutes % 60).padStart(2, "0")} min` : `${minutes} min`;
}

function dateEnjours(date: string) {
  return new Date(`${date}T12:00:00Z`);
}

function joursConsecutifs(dates: string[]) {
  let maximum = 0;
  let courant = 0;
  let precedent = "";
  for (const date of dates) {
    if (precedent && dateEnjours(date).getTime() - dateEnjours(precedent).getTime() === 86400000) courant += 1;
    else courant = 1;
    maximum = Math.max(maximum, courant);
    precedent = date;
  }
  return maximum;
}

function Progression({ valeur, couleur = "bg-bleu", titre }: { valeur: number; couleur?: string; titre: string }) {
  const bornee = Math.max(0, Math.min(100, valeur));
  return (
    <div className="h-2 overflow-hidden rounded-full bg-surligneur" role="progressbar" aria-label={titre} aria-valuemin={0} aria-valuemax={100} aria-valuenow={bornee}>
      <div className={`h-full rounded-full ${couleur}`} style={{ width: `${bornee}%` }} />
    </div>
  );
}

function Anneau({ valeur, taille = 108, couleur = "var(--bleu)", label }: { valeur: number | null; taille?: number; couleur?: string; label: string }) {
  const rayon = 40;
  const circonference = 2 * Math.PI * rayon;
  const affiche = valeur === null ? 0 : Math.max(0, Math.min(100, valeur));
  return (
    <svg width={taille} height={taille} viewBox="0 0 100 100" role="img" aria-label={valeur === null ? `${label} : pas encore mesuré` : `${label} : ${valeur} sur 100`}>
      <circle cx="50" cy="50" r={rayon} fill="none" stroke="var(--filet)" strokeWidth="9" />
      <circle cx="50" cy="50" r={rayon} fill="none" stroke={valeur === null ? "var(--filet)" : couleur} strokeWidth="9" strokeLinecap="round" strokeDasharray={`${circonference * affiche / 100} ${circonference}`} transform="rotate(-90 50 50)" />
      <text x="50" y="48" textAnchor="middle" fill="var(--encre)" fontSize="23" fontWeight="700">{valeur ?? "—"}</text>
      <text x="50" y="64" textAnchor="middle" fill="var(--doux)" fontSize="9">{valeur === null ? "à mesurer" : "/ 100"}</text>
    </svg>
  );
}

function MiniHistogramme({ points, titre }: { points: { stanine: number; scorePct: number; faiteLe: string }[]; titre: string }) {
  const visibles = points.slice(-12);
  if (!visibles.length) return <div className="flex h-14 items-center justify-center rounded-lg bg-surligneur text-xs text-doux">Pas encore de résultats</div>;
  return (
    <div className="flex h-14 items-end gap-1 rounded-lg bg-surligneur px-2 py-1" role="img" aria-label={`${titre} : ${visibles.length} derniers résultats, Stanine de 1 à 9`}>
      {visibles.map((point, index) => (
        <span key={`${point.faiteLe}-${index}`} className={`min-w-1 flex-1 rounded-t-sm ${index >= visibles.length - 5 ? "bg-bleu" : "bg-bleu/35"}`} style={{ height: `${Math.max(10, (point.stanine / 9) * 100)}%` }} title={`${dateLongue.format(new Date(point.faiteLe))} · ${point.scorePct}% · Stanine ${point.stanine}`} />
      ))}
    </div>
  );
}

function Metric({ label, value, note, tone = "" }: { label: string; value: string; note: string; tone?: string }) {
  return (
    <div className="flex min-h-28 flex-col justify-between gap-3 rounded-xl border border-filet bg-carte p-4">
      <p className="text-xs font-medium text-doux">{label}</p>
      <div>
        <p className={`font-serif text-2xl font-semibold tabular-nums sm:text-3xl ${tone}`}>{value}</p>
        <p className="mt-1 text-xs leading-4 text-doux">{note}</p>
      </div>
    </div>
  );
}

function CarteEpreuve({ epreuve, aptitude }: { epreuve: Stats["epreuves"][number]; aptitude: string }) {
  const couleur = epreuve.tendance === "hausse" ? "text-vert" : epreuve.tendance === "baisse" ? "text-corail" : "text-doux";
  return (
    <article className="flex flex-col gap-4 rounded-xl border border-filet bg-carte p-4 sm:p-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[0.68rem] font-bold tracking-[.12em] text-ocre uppercase">{aptitude}</p>
          <h3 className="mt-1 font-serif text-xl font-semibold leading-tight">{epreuve.epreuve}</h3>
        </div>
        <span className={`shrink-0 rounded-full bg-surligneur px-3 py-1 text-xs font-semibold ${couleur}`}>
          {epreuve.tendance === "hausse" ? "↗ En hausse" : epreuve.tendance === "baisse" ? "↘ À surveiller" : epreuve.tendance === "stable" ? "→ Stable" : "À confirmer"}
        </span>
      </header>
      <MiniHistogramme points={epreuve.serie} titre={epreuve.epreuve} />
      <PositionStanine stanine={epreuve.derniereStanine} compact />
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
        <div><dt className="text-[0.68rem] text-doux">Tentatives</dt><dd className="mt-0.5 font-mono text-lg font-semibold">{epreuve.tentatives}</dd></div>
        <div><dt className="text-[0.68rem] text-doux">Niveau récent</dt><dd className="mt-0.5 font-mono text-lg font-semibold">{epreuve.mediane5 === null ? "—" : `${nombre(epreuve.mediane5)} / 9`}</dd></div>
        <div><dt className="text-[0.68rem] text-doux">Meilleure Stanine</dt><dd className="mt-0.5 font-mono text-lg font-semibold">{epreuve.meilleureStanine} / 9</dd></div>
        <div><dt className="text-[0.68rem] text-doux">Moyenne récente</dt><dd className="mt-0.5 font-mono text-lg font-semibold">{epreuve.scoreMoyen5 === null ? "—" : `${nombre(epreuve.scoreMoyen5)} %`}</dd></div>
      </dl>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-filet pt-3 text-xs text-doux">
        <span>Dernier essai : {dateHeure.format(new Date(epreuve.derniere))}</span>
        {epreuve.mediane5 === null ? <span>{Math.max(0, 5 - epreuve.tentatives)} tentative{epreuve.tentatives >= 4 ? "" : "s"} avant la première mesure complète</span> : <TendanceTexte e={epreuve} />}
      </div>
      <details className="group rounded-lg bg-surligneur px-3 py-2.5">
        <summary className="cursor-pointer list-none text-sm font-semibold">Voir le détail des derniers essais <span aria-hidden="true" className="float-right text-doux group-open:rotate-180">⌄</span></summary>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-filet text-doux"><tr><th className="py-2 pr-3 font-medium">Date</th><th className="py-2 pr-3 text-right font-medium">Score</th><th className="py-2 text-right font-medium">Stanine</th></tr></thead>
            <tbody className="divide-y divide-filet">
              {[...epreuve.serie].reverse().slice(0, 12).map((point, index) => <tr key={`${point.faiteLe}-${index}`}><td className="py-2 pr-3">{dateHeure.format(new Date(point.faiteLe))}</td><td className="py-2 pr-3 text-right font-mono">{point.scorePct} %</td><td className="py-2 text-right font-mono font-semibold">{point.stanine} / 9</td></tr>)}
            </tbody>
          </table>
        </div>
        <Link href={`/resultats/epreuve?nom=${encodeURIComponent(epreuve.epreuve)}`} className="mt-3 inline-block text-xs font-semibold text-bleu underline underline-offset-2">Ouvrir la courbe complète et l’historique →</Link>
      </details>
    </article>
  );
}

function BandeauPhase({ phase }: { phase: Stats["indice"]["phases"][number] }) {
  const couleur = phase.id === "psy0" ? "var(--bleu)" : phase.id === "psy1" ? "var(--corail)" : "var(--ocre)";
  return (
    <article className="flex items-center gap-4 rounded-xl border border-filet bg-carte p-4">
      <Anneau valeur={phase.valeur} taille={82} couleur={couleur} label={`Indice ${phase.nom}`} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1"><h3 className="font-serif text-lg font-semibold">{phase.nom}</h3><span className="text-xs font-semibold text-doux">{phase.partMesuree}% mesuré</span></div>
        <Progression valeur={phase.partMesuree} couleur={phase.id === "psy0" ? "bg-bleu" : phase.id === "psy1" ? "bg-corail" : "bg-ocre"} titre={`Couverture ${phase.nom}`} />
        <p className="mt-2 text-xs leading-5 text-doux">{phase.detail}</p>
      </div>
    </article>
  );
}

export function DashboardResultats({ stats, imports, derniereAnalyse, premierExportManquant = false }: { stats: Stats | null; imports: ImportLigne[]; derniereAnalyse: AnalyseEnregistree | null; premierExportManquant?: boolean }) {
  const totalImports = imports.length;
  const medailles = compterMedaillesObtenues(construireSeriesMedailles(stats));
  if (premierExportManquant) {
    return (
      <div className="flex flex-col gap-6">
        <header className="flex flex-col gap-2">
          <p className="text-xs font-bold tracking-[.16em] text-ocre uppercase">Dossier de préparation</p>
          <div className="flex flex-wrap items-center gap-3"><h1 className="font-serif text-3xl font-medium sm:text-4xl">Mes résultats</h1><LogoAirFrance /></div>
          <p className="max-w-2xl text-sm leading-6 text-doux">Ton espace de suivi personnel s&apos;active avec ton premier export Pilotest.</p>
        </header>

        <section className="relative isolate overflow-hidden rounded-2xl border border-filet bg-carte" aria-labelledby="titre-resultats-verrouilles">
          <div aria-hidden="true" className="pointer-events-none select-none blur-md">
            <div className="grid gap-3 bg-surligneur/50 p-5 sm:grid-cols-3 sm:p-7">
              {[
                ["Indice de préparation", "—"],
                ["Exercices réalisés", "—"],
                ["Épreuves mesurées", "—"],
              ].map(([label, valeur]) => (
                <div key={label} className="rounded-xl border border-filet bg-carte p-4">
                  <p className="text-xs font-semibold text-doux">{label}</p><p className="mt-2 font-serif text-3xl font-semibold">{valeur}</p>
                  <div className="mt-3 h-2 rounded-full bg-filet" /><div className="mt-2 h-2 w-2/3 rounded-full bg-filet/70" />
                </div>
              ))}
            </div>
            <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-7">
              <div className="h-48 rounded-xl border border-filet bg-carte p-5"><div className="h-3 w-2/5 rounded-full bg-filet" /><div className="mt-6 flex h-28 items-end gap-2">{[35, 58, 42, 76, 55, 88, 64, 94].map((hauteur, i) => <span key={i} className="flex-1 rounded-t bg-bleu/25" style={{ height: `${hauteur}%` }} />)}</div></div>
              <div className="h-48 rounded-xl border border-filet bg-carte p-5"><div className="h-3 w-1/3 rounded-full bg-filet" />{[1, 2, 3, 4].map((n) => <div key={n} className="mt-4 flex items-center gap-3"><span className="size-7 rounded-full bg-filet" /><span className="h-2 flex-1 rounded-full bg-filet/80" /><span className="h-4 w-8 rounded bg-filet" /></div>)}</div>
            </div>
          </div>
          <div className="absolute inset-0 grid place-items-center bg-carte/75 p-4 backdrop-blur-[2px] sm:p-7">
            <div className="max-w-lg text-center">
              <span aria-hidden="true" className="mx-auto grid size-12 place-items-center rounded-2xl bg-bleu text-white shadow-md shadow-bleu/20">
                <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/></svg>
              </span>
              <p className="mt-4 text-xs font-bold tracking-[.16em] text-ocre uppercase">Ton dossier est prêt</p>
              <h2 id="titre-resultats-verrouilles" className="mt-2 font-serif text-2xl font-semibold sm:text-3xl">Débloque tes résultats</h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-doux">Importe ton premier CSV Pilotest pour découvrir ta synthèse, tes scores par exercice et leur évolution.</p>
              <a href="#import-pilotest" className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-bleu px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">Importer mon premier CSV <span aria-hidden="true">↓</span></a>
            </div>
          </div>
        </section>

        <section id="import-pilotest" className="scroll-mt-8 rounded-xl border border-filet bg-surligneur/50 p-3 sm:p-4" aria-labelledby="titre-premier-import">
          <h2 id="titre-premier-import" className="mb-3 px-1 font-serif text-xl font-semibold">Commence par importer tes résultats</h2>
          <ImportPilotest />
        </section>
      </div>
    );
  }

  if (!stats) {
    return <><header className="flex flex-col gap-2"><p className="text-xs font-bold tracking-[.16em] text-ocre uppercase">Dossier de préparation</p><div className="flex flex-wrap items-center gap-3"><h1 className="font-serif text-3xl font-medium sm:text-4xl">Mes résultats</h1><LogoAirFrance /></div><p className="max-w-2xl text-sm leading-6 text-doux">Retrouve ici ton niveau, tes tendances et le détail de chaque exercice.</p></header><ImportPilotest /></>;
  }

  const g = stats.global;
  const temps = estimerTempsPilotest(stats.epreuves);
  const epreuvesParNom = new Map(stats.epreuves.map((e) => [e.epreuve, e]));
  const aptitudeParEpreuve = new Map(stats.referentiel.map((r) => [r.epreuve, stats.aptitudes.find((a) => a.id === r.aptitudeId)?.nom ?? "Non classée"]));
  const references = stats.referentiel;
  const testsCommences = references.filter((r) => epreuvesParNom.has(r.epreuve)).length;
  const faussesEpreuves = stats.epreuves.filter((e) => e.mediane5 !== null);
  const staninesRecentes = faussesEpreuves.map((e) => e.mediane5!);
  const moyenneRecente = staninesRecentes.length ? staninesRecentes.reduce((sum, n) => sum + n, 0) / staninesRecentes.length : null;
  const progression = stats.epreuves.filter((e) => e.tendance === "hausse");
  const baisse = stats.epreuves.filter((e) => e.tendance === "baisse");
  const stables = stats.epreuves.filter((e) => e.tendance === "stable");
  const nonMesurees = stats.epreuves.filter((e) => e.mediane5 === null);
  const atout = [...faussesEpreuves].sort((a, b) => b.mediane5! - a.mediane5! || b.meilleureStanine - a.meilleureStanine)[0];
  const priorite = [...baisse].sort((a, b) => (a.mediane5 ?? 10) - (b.mediane5 ?? 10))[0]
    ?? [...faussesEpreuves].sort((a, b) => a.mediane5! - b.mediane5!)[0]
    ?? [...nonMesurees].sort((a, b) => b.tentatives - a.tentatives)[0];
  const scoreDistribution = Array.from({ length: 9 }, (_, index) => ({ niveau: index + 1, nombre: stats.epreuves.reduce((sum, e) => sum + e.serie.filter((point) => point.stanine === index + 1).length, 0) }));
  const maxDistribution = Math.max(1, ...scoreDistribution.map((d) => d.nombre));
  const meilleurJour = [...stats.calendrier].sort((a, b) => b.tentatives - a.tentatives || b.secondes - a.secondes)[0];
  const totalAttendu = references.length;
  const moyenneTentatives = stats.epreuves.length ? g.tentatives / stats.epreuves.length : 0;
  const joursActifs = stats.calendrier.length;
  const joursConsecutifsMax = joursConsecutifs(stats.calendrier.map((j) => j.date));
  const medaillesPct = Math.round((medailles / TOTAL_MEDAILLES) * 100);
  const totalTentativesMesurees = faussesEpreuves.reduce((sum, e) => sum + e.tentatives, 0);
  const referencesParAptitude = new Map<string, typeof references>();
  for (const reference of references) {
    const cle = reference.aptitudeId ?? "non-classee";
    referencesParAptitude.set(cle, [...(referencesParAptitude.get(cle) ?? []), reference]);
  }
  const aptitudesCompletes = stats.aptitudes.map((aptitude) => {
    const attendu = referencesParAptitude.get(aptitude.id) ?? [];
    const commencees = attendu.filter((r) => epreuvesParNom.has(r.epreuve)).length;
    return { ...aptitude, totalCatalogue: attendu.length, commencees, couverture: attendu.length ? Math.round((commencees / attendu.length) * 100) : 0 };
  }).filter((aptitude) => aptitude.totalCatalogue > 0);
  const medianeGlobale = moyenneRecente === null ? null : Math.round(moyenneRecente * 10) / 10;

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <p className="text-xs font-bold tracking-[.16em] text-ocre uppercase">Dossier de préparation · données personnelles</p>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-serif text-3xl font-medium sm:text-4xl">Mes résultats</h1>
            <LogoAirFrance />
          </div>
          <p className="max-w-2xl text-sm leading-6 text-doux">Le détail de ton entraînement, analysé à partir des exports Pilotest et de tes activités MyCadet.</p>
        </div>
        <a href="#import-pilotest" className="rounded-full bg-bleu px-5 py-3 text-sm font-semibold text-white hover:opacity-90">Actualiser mes données ↗</a>
      </header>

      <nav aria-label="Sections des résultats" className="flex gap-2 overflow-x-auto border-b border-filet pb-2 text-sm">
        <a href="#synthese" className="whitespace-nowrap rounded-full bg-surligneur px-3 py-2 font-semibold">Synthèse</a>
        <a href="#phases" className="whitespace-nowrap rounded-full px-3 py-2 text-doux hover:bg-surligneur">Phases</a>
        <a href="#aptitudes" className="whitespace-nowrap rounded-full px-3 py-2 text-doux hover:bg-surligneur">Aptitudes</a>
        <a href="#epreuves" className="whitespace-nowrap rounded-full px-3 py-2 text-doux hover:bg-surligneur">Chaque épreuve</a>
        <a href="#activite" className="whitespace-nowrap rounded-full px-3 py-2 text-doux hover:bg-surligneur">Activité</a>
        <a href="#imports" className="whitespace-nowrap rounded-full px-3 py-2 text-doux hover:bg-surligneur">Exports</a>
      </nav>

      <section id="synthese" className="scroll-mt-8 overflow-hidden rounded-2xl border border-filet bg-carte" aria-labelledby="titre-synthese">
        <div className="grid gap-6 bg-surligneur/60 p-5 sm:p-7 lg:grid-cols-[1.15fr_.85fr]">
          <div className="flex flex-col justify-between gap-6">
            <div>
              <p className="text-xs font-bold tracking-[.14em] text-bleu uppercase">Indice de préparation</p>
              <h2 id="titre-synthese" className="mt-2 font-serif text-2xl font-medium">Une lecture d’ensemble de tes acquis</h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-doux">Cet indice synthétise le niveau Pilotest, la couverture des aptitudes, la régularité, l’anglais et la culture aéronautique lorsqu’ils sont mesurés.</p>
            </div>
            <div className="flex flex-wrap items-center gap-5">
              <Anneau valeur={stats.indice.valeur} taille={148} label="Indice de préparation" />
              <div className="max-w-sm">
                <p className="font-serif text-xl font-semibold">{stats.indice.valeur === null ? "Pas encore assez de mesures" : stats.indice.valeur >= 75 ? "Base solide en construction" : stats.indice.valeur >= 50 ? "Des acquis se dessinent" : "Le profil se construit"}</p>
                <p className="mt-2 text-sm leading-5 text-doux">{stats.indice.partMesuree}% des critères de l’indice sont mesurés. Les autres sont écartés du calcul, pas comptés comme des résultats faibles.</p>
                <p className="mt-3 text-xs font-semibold text-bleu">Repère d’entraînement · pas une probabilité d’admission</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 rounded-xl border border-filet bg-carte p-4 sm:p-5">
            <div className="flex items-baseline justify-between gap-3"><h3 className="font-serif text-xl font-semibold">Ce qui compose l’indice</h3><span className="text-xs text-doux">poids de base</span></div>
            {stats.indice.composantes.map((composante) => (
              <div key={composante.id} className="flex flex-col gap-1.5 border-t border-filet pt-3 first:border-0 first:pt-0">
                <div className="flex items-baseline justify-between gap-3"><span className="text-sm font-semibold">{composante.nom}</span><span className="font-mono text-sm font-semibold">{composante.valeur === null ? "À mesurer" : `${composante.valeur} / 100`} <span className="text-xs font-normal text-doux">· {composante.poids}%</span></span></div>
                <Progression valeur={composante.valeur ?? 0} couleur={composante.valeur === null ? "bg-filet" : composante.id === "culture" ? "bg-ocre" : composante.id === "anglais" ? "bg-corail" : "bg-bleu"} titre={`${composante.nom} ${composante.valeur ?? 0}%`} />
                <p className="text-xs leading-4 text-doux">{composante.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Indicateurs clés de préparation">
        <Metric label="Exercices réalisés" value={String(g.tentatives)} note={`${g.tentatives30j} sur les 30 derniers jours · moyenne ${nombre(moyenneTentatives)} par épreuve`} />
        <Metric label="Épreuves mesurées" value={`${g.epreuvesMesurees} / ${totalAttendu || g.epreuves}`} note={`${testsCommences} commencées · 5 tentatives requises pour une médiane`} tone="text-bleu" />
        <Metric label="Temps d’entraînement estimé" value={temps.libelle} note="Durées Pilotest estimées à partir des exercices importés" />
        <Metric label="Jours actifs" value={String(joursActifs)} note={`${joursConsecutifsMax} jour${joursConsecutifsMax > 1 ? "s" : ""} consécutif${joursConsecutifsMax > 1 ? "s" : ""} au maximum · historique complet`} />
      </section>

      <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-4" aria-label="Résumé statistique du dossier">
        <Metric label="Stanine moyen des épreuves mesurées" value={medianeGlobale === null ? "—" : `${nombre(medianeGlobale)} / 9`} note={`${faussesEpreuves.length} épreuve${faussesEpreuves.length > 1 ? "s" : ""} avec au moins 5 tentatives`} />
        <Metric label="Progressions mesurées" value={String(progression.length)} note="Écart d’au moins 1 point entre les deux blocs de 5 essais" tone="text-vert" />
        <Metric label="Résultats à surveiller" value={String(baisse.length)} note={`${stables.length} épreuve${stables.length > 1 ? "s" : ""} stable${stables.length > 1 ? "s" : ""} · mêmes règles de comparaison`} tone={baisse.length ? "text-corail" : ""} />
        <Metric label="Meilleures Stanines" value={String(stats.epreuves.filter((e) => e.meilleureStanine === 9).length)} note="Épreuves où tu as déjà atteint la classe 9" tone="text-ocre" />
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.2fr_.8fr]">
        <div className="flex flex-col gap-4 rounded-xl border border-filet bg-carte p-4 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold tracking-[.14em] text-ocre uppercase">Lecture du profil</p><h2 className="mt-1 font-serif text-2xl font-medium">Les signaux derrière les chiffres</h2></div><span className="text-xs text-doux">Calculé avec ton historique</span></div>
          <div className="grid gap-3 md:grid-cols-2">
            <article className="rounded-xl border border-filet bg-surligneur/50 p-4">
              <p className="text-xs font-bold tracking-wider text-vert uppercase">Point d’appui</p>
              {atout ? <><h3 className="mt-2 font-serif text-xl font-semibold">{atout.epreuve}</h3><p className="mt-1 text-sm leading-5 text-doux">Médiane récente de {nombre(atout.mediane5!)} / 9 sur les 5 derniers essais ; meilleure Stanine : {atout.meilleureStanine} / 9.</p><Link href={`/resultats/epreuve?nom=${encodeURIComponent(atout.epreuve)}`} className="mt-3 inline-block text-xs font-semibold text-bleu underline underline-offset-2">Voir les essais →</Link></> : <p className="mt-2 text-sm leading-5 text-doux">Il faut cinq tentatives sur une épreuve pour faire ressortir un point d’appui mesuré.</p>}
            </article>
            <article className="rounded-xl border border-filet bg-surligneur/50 p-4">
              <p className="text-xs font-bold tracking-wider text-corail uppercase">Prochaine priorité</p>
              {priorite ? <><h3 className="mt-2 font-serif text-xl font-semibold">{priorite.epreuve}</h3><p className="mt-1 text-sm leading-5 text-doux">{priorite.tendance === "baisse" ? `La médiane récente recule de ${nombre(Math.abs((priorite.mediane5 ?? 0) - (priorite.medianePrecedente ?? 0)))} point(s) par rapport au bloc précédent.` : priorite.mediane5 === null ? `${Math.max(0, 5 - priorite.tentatives)} tentative(s) avant de disposer d’une première médiane complète.` : `C’est la médiane la plus basse parmi tes épreuves mesurées (${nombre(priorite.mediane5)} / 9).`}</p><Link href={`/resultats/epreuve?nom=${encodeURIComponent(priorite.epreuve)}`} className="mt-3 inline-block text-xs font-semibold text-bleu underline underline-offset-2">Examiner cette épreuve →</Link></> : <p className="mt-2 text-sm leading-5 text-doux">Commence par importer quelques résultats pour faire apparaître une priorité personnalisée.</p>}
            </article>
          </div>
          <div className="rounded-xl bg-surligneur p-4">
            <p className="text-sm leading-6">{g.tentatives} résultats importés sur {stats.epreuves.length} épreuve{stats.epreuves.length > 1 ? "s" : ""} ; {totalTentativesMesurees} de ces tentatives alimentent actuellement les médianes de 5 essais. {progression.length ? `${progression.length} tendance${progression.length > 1 ? "s" : ""} en hausse.` : "Aucune tendance de hausse ne dépasse encore le seuil de comparaison."}</p>
          </div>
        </div>

        <Link href="/resultats/medailles" className="flex flex-col justify-between gap-5 rounded-xl border border-filet bg-carte p-5 transition hover:border-bleu sm:p-6">
          <div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold tracking-[.14em] text-ocre uppercase">Étapes franchies</p><h2 className="mt-1 font-serif text-2xl font-medium">Mes médailles</h2><p className="mt-2 max-w-sm text-sm leading-5 text-doux">Jalons de progression, de pratique et de régularité.</p></div><span aria-hidden="true" className="text-4xl">🏅</span></div>
          <div><div className="flex items-baseline justify-between gap-3"><span className="font-serif text-3xl font-semibold">{medailles} <span className="text-base font-normal text-doux">/ {TOTAL_MEDAILLES}</span></span><span className="text-xs text-doux">{medaillesPct}%</span></div><Progression valeur={medaillesPct} titre="Médailles obtenues" /><span className="mt-3 inline-block text-sm font-semibold text-bleu">Ouvrir la collection →</span></div>
        </Link>
      </section>

      <section id="phases" className="scroll-mt-8 flex flex-col gap-3" aria-labelledby="titre-phases">
        <div><p className="text-xs font-bold tracking-[.14em] text-ocre uppercase">Préparation par étape</p><h2 id="titre-phases" className="mt-1 font-serif text-2xl font-medium">PSY0, PSY1 et PSY2</h2><p className="mt-1 text-sm text-doux">Chaque score est accompagné de sa couverture : un résultat partiel ne vaut pas mesure complète.</p></div>
        <div className="grid gap-3 lg:grid-cols-3">{stats.indice.phases.map((phase) => <BandeauPhase key={phase.id} phase={phase} />)}</div>
        <details className="rounded-xl border border-filet bg-carte p-4"><summary className="cursor-pointer text-sm font-semibold">Comment les scores par phase sont calculés</summary><div className="mt-4 grid gap-3 md:grid-cols-3">{stats.indice.phases.map((phase) => <div key={phase.id} className="rounded-lg bg-surligneur p-3"><p className="font-semibold">{phase.nom}</p><p className="mt-1 text-xs leading-5 text-doux">{phase.detail}</p>{phase.criteres.map((critere) => <p key={critere.nom} className="mt-2 text-xs"><span className="font-semibold">{critere.nom} · {critere.valeur === null ? "non mesuré" : `${critere.valeur}/100`}</span><br /><span className="text-doux">{critere.detail}</span></p>)}</div>)}</div></details>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.25fr_.75fr]">
        <EvolutionResultats jours={stats.calendrier} tentatives={stats.epreuves.flatMap((epreuve) => epreuve.serie)} />
        <section className="flex flex-col gap-4 rounded-xl border border-filet bg-carte p-4 sm:p-6" aria-labelledby="titre-distribution">
          <div><p className="text-xs font-bold tracking-[.14em] text-ocre uppercase">Répartition</p><h2 id="titre-distribution" className="mt-1 font-serif text-2xl font-medium">Tes Stanines importées</h2><p className="mt-1 text-sm text-doux">Distribution de tous les résultats bruts conservés, sur l’échelle Pilotest de 1 à 9.</p></div>
          <div className="flex h-40 items-end gap-2 border-b border-filet px-1" role="img" aria-label={`Répartition de ${g.tentatives} Stanines importées`}>
            {scoreDistribution.map((d) => <div key={d.niveau} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"><span className="text-[0.65rem] tabular-nums text-doux">{d.nombre || ""}</span><span className={`w-full max-w-10 rounded-t-md ${d.niveau >= 7 ? "bg-vert" : d.niveau <= 3 ? "bg-corail/70" : "bg-bleu/65"}`} style={{ height: `${d.nombre ? Math.max(5, (d.nombre / maxDistribution) * 75) : 0}%` }} /><span className="pb-1 text-xs font-mono text-doux">{d.niveau}</span></div>)}
          </div>
          <div className="grid grid-cols-3 gap-2 text-center text-xs"><div className="rounded-lg bg-surligneur p-2"><p className="font-mono text-lg font-semibold">{scoreDistribution.slice(0, 3).reduce((s, d) => s + d.nombre, 0)}</p><p className="text-doux">Stanines 1–3</p></div><div className="rounded-lg bg-surligneur p-2"><p className="font-mono text-lg font-semibold">{scoreDistribution.slice(3, 6).reduce((s, d) => s + d.nombre, 0)}</p><p className="text-doux">Stanines 4–6</p></div><div className="rounded-lg bg-surligneur p-2"><p className="font-mono text-lg font-semibold">{scoreDistribution.slice(6).reduce((s, d) => s + d.nombre, 0)}</p><p className="text-doux">Stanines 7–9</p></div></div>
          <p className="text-xs leading-5 text-doux">Une Stanine compare une performance à l’étalonnage Pilotest. Les résultats de tests différents ne sont pas des pourcentages de réussite à la sélection.</p>
        </section>
      </section>

      <section id="aptitudes" className="scroll-mt-8 flex flex-col gap-4" aria-labelledby="titre-aptitudes">
        <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold tracking-[.14em] text-ocre uppercase">Couverture et niveau</p><h2 id="titre-aptitudes" className="mt-1 font-serif text-2xl font-medium">Cartographie des aptitudes</h2><p className="mt-1 text-sm text-doux">Le niveau est calculé uniquement sur les épreuves mesurées ; la barre montre les épreuves du référentiel déjà commencées.</p></div><span className="text-sm font-semibold">{testsCommences} / {totalAttendu || testsCommences} commencées</span></div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {aptitudesCompletes.map((aptitude) => (
            <article key={aptitude.id} className="flex flex-col gap-3 rounded-xl border border-filet bg-carte p-4">
              <div className="flex items-start justify-between gap-3"><div><h3 className="font-serif text-lg font-semibold">{aptitude.nom}</h3><p className="mt-1 text-xs text-doux">{aptitude.tentatives} tentatives · {aptitude.epreuvesMesurees} médiane{aptitude.epreuvesMesurees === 1 ? "" : "s"} mesurée{aptitude.epreuvesMesurees === 1 ? "" : "s"}</p></div><span className="font-mono text-lg font-semibold">{aptitude.niveau === null ? "—" : `${nombre(aptitude.niveau)}/9`}</span></div>
              <Progression valeur={aptitude.couverture} titre={`${aptitude.nom} : ${aptitude.commencees} épreuves commencées sur ${aptitude.totalCatalogue}`} couleur={aptitude.niveau === null ? "bg-filet" : aptitude.niveau >= 7 ? "bg-vert" : aptitude.niveau < 4 ? "bg-corail" : "bg-bleu"} />
              <p className="text-xs text-doux">{aptitude.commencees} / {aptitude.totalCatalogue} épreuve{aptitude.totalCatalogue === 1 ? "" : "s"} commencée{aptitude.commencees === 1 ? "" : "s"} dans le référentiel</p>
            </article>
          ))}
        </div>
      </section>

      <section id="epreuves" className="scroll-mt-8 flex flex-col gap-4" aria-labelledby="titre-epreuves">
        <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold tracking-[.14em] text-ocre uppercase">Analyse détaillée</p><h2 id="titre-epreuves" className="mt-1 font-serif text-2xl font-medium">Chaque épreuve, essai par essai</h2><p className="mt-1 text-sm text-doux">Stanine récente, score, meilleur résultat, tendance et historique des 12 dernières lignes de chaque épreuve.</p></div><span className="text-sm text-doux">{stats.epreuves.length} épreuve{stats.epreuves.length > 1 ? "s" : ""} importée{stats.epreuves.length > 1 ? "s" : ""}</span></div>
        {stats.epreuves.length ? <div className="grid gap-3 xl:grid-cols-2">{stats.epreuves.map((e) => <CarteEpreuve key={e.epreuve} epreuve={e} aptitude={aptitudeParEpreuve.get(e.epreuve) ?? "Non classée"} />)}</div> : <p className="rounded-xl border border-filet bg-carte p-5 text-sm text-doux">Aucune épreuve n’est encore présente dans les exports importés.</p>}
        {nonMesurees.length ? <div className="rounded-xl border border-filet bg-surligneur p-4 text-sm leading-5"><strong>Lecture des petits historiques :</strong> {nonMesurees.length} épreuve{nonMesurees.length > 1 ? "s" : ""} n’a pas encore 5 tentatives. Les résultats restent visibles, mais aucune médiane récente ni tendance n’est affichée avant le seuil.</div> : null}
      </section>

      <section id="activite" className="scroll-mt-8 flex flex-col gap-4" aria-labelledby="titre-activite">
        <div><p className="text-xs font-bold tracking-[.14em] text-ocre uppercase">Régularité</p><h2 id="titre-activite" className="mt-1 font-serif text-2xl font-medium">Quand tu t’entraînes</h2><p className="mt-1 text-sm text-doux">Les dates proviennent des tentatives importées ; les durées restent des estimations par format.</p></div>
        <div className="grid gap-4 xl:grid-cols-[1.15fr_.85fr]">
          <CalendrierEntrainement jours={stats.calendrier} moisCourant={cleMois(new Date())} />
          <div className="flex flex-col gap-4 rounded-xl border border-filet bg-carte p-4 sm:p-5">
            <div><h3 className="font-serif text-xl font-semibold">Repères de rythme</h3><p className="mt-1 text-sm text-doux">Activité observée dans tes imports, sans extrapoler les séances non enregistrées.</p></div>
            <div className="grid grid-cols-2 gap-3"><Metric label="Semaines actives" value={`${g.semainesActives8} / 8`} note="au moins une tentative" /><Metric label="Jours actifs au total" value={String(joursActifs)} note="jours distincts avec un résultat" /><Metric label="Plus grosse journée" value={String(meilleurJour?.tentatives ?? 0)} note={meilleurJour ? dateLongue.format(dateEnjours(meilleurJour.date)) : "aucune activité"} /><Metric label="Temps estimé cumulé" value={temps.libelle} note="durées usuelles × marge de session" /></div>
            <p className="rounded-lg bg-surligneur p-3 text-xs leading-5 text-doux">Les temps sont estimés depuis les durées usuelles des épreuves. Ils ne mesurent pas le temps réel passé sur Pilotest.</p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-2" aria-label="Activités MyCadet et analyse personnalisée">
        <div className="flex flex-col gap-4 rounded-xl border border-filet bg-carte p-4 sm:p-6">
          <div><p className="text-xs font-bold tracking-[.14em] text-ocre uppercase">Autres entraînements</p><h2 className="mt-1 font-serif text-2xl font-medium">Anglais, culture et cours</h2><p className="mt-1 text-sm text-doux">Les données MyCadet alimentent leur propre critère lorsqu’elles sont disponibles.</p></div>
          <dl className="flex flex-col divide-y divide-filet">
            <div className="flex items-center justify-between gap-3 py-3"><dt><p className="font-semibold">Test d’anglais</p><p className="text-xs text-doux">Dernier niveau estimé, objectif B2</p></dt><dd className="font-mono text-lg font-semibold">{stats.anglais ? `${stats.anglais.niveau} → ${stats.anglais.objectif}` : "À faire"}</dd></div>
            <div className="flex items-center justify-between gap-3 py-3"><dt><p className="font-semibold">Quiz aéronautiques</p><p className="text-xs text-doux">Sur les 60 derniers jours</p></dt><dd className="font-mono text-lg font-semibold">{stats.culture.total ? `${stats.culture.bonnes} / ${stats.culture.total}` : "Aucune réponse"}</dd></div>
            <div className="flex items-center justify-between gap-3 py-3"><dt><p className="font-semibold">Temps actif sur les cours PSY2</p><p className="text-xs text-doux">Mesure enregistrée par MyCadet</p></dt><dd className="font-mono text-lg font-semibold">{stats.tempsCoursPsy2Secondes ? duree(stats.tempsCoursPsy2Secondes) : "Pas encore mesuré"}</dd></div>
          </dl>
          <div className="flex flex-wrap gap-2"><Link href="/anglais" className="rounded-full border border-filet px-3 py-2 text-xs font-semibold hover:bg-surligneur">Travailler l’anglais →</Link><Link href="/cours/culture" className="rounded-full border border-filet px-3 py-2 text-xs font-semibold hover:bg-surligneur">Quiz aéronautiques →</Link><Link href="/cours" className="rounded-full border border-filet px-3 py-2 text-xs font-semibold hover:bg-surligneur">Voir les cours →</Link></div>
        </div>
        <div className="flex flex-col gap-4">
          {iaConfiguree() ? <AnalyseIA derniere={derniereAnalyse} disponible analysable={analysable(stats.epreuves)} nouvelles={derniereAnalyse?.tentatives !== g.tentatives} tendance={tendanceFactuelle(stats.epreuves)} /> : <AnalyseAuto tendance={tendanceFactuelle(stats.epreuves)} analyse={analysable(stats.epreuves) ? redigerSansIA(construireResume(stats.epreuves, stats.aptitudes, g, stats.indice)) : null} />}
        </div>
      </section>

      <section id="imports" className="scroll-mt-8 flex flex-col gap-4" aria-labelledby="titre-imports">
        <div><p className="text-xs font-bold tracking-[.14em] text-ocre uppercase">Traçabilité</p><h2 id="titre-imports" className="mt-1 font-serif text-2xl font-medium">Tes exports et leur historique</h2><p className="mt-1 text-sm text-doux">Chaque fichier reste rattaché à ton compte ; les lignes rejetées sont détaillées pour faciliter la correction.</p></div>
        <CalendrierImports imports={imports} />
        <div id="import-pilotest" className="scroll-mt-8 rounded-xl border border-filet bg-surligneur/50 p-3 sm:p-4"><h3 className="mb-3 px-1 font-serif text-xl font-semibold">Importer un nouvel export Pilotest</h3><ImportPilotest /></div>
        <div className="flex flex-wrap items-baseline justify-between gap-2"><h3 className="font-serif text-xl font-semibold">Historique des imports</h3><span className="text-xs text-doux">{totalImports} fichier{totalImports === 1 ? "" : "s"} récent{totalImports === 1 ? "" : "s"} affiché{totalImports === 1 ? "" : "s"}</span></div>
        {!imports.length ? <p className="rounded-xl border border-filet bg-carte p-4 text-sm text-doux">Aucun export enregistré pour l’instant.</p> : <ul className="flex flex-col divide-y divide-filet rounded-xl border border-filet bg-carte px-4">{imports.map((item) => { const rejets = Array.isArray(item.rejets) ? item.rejets as { ligne: number; raison: string }[] : []; return <li key={item.id} className="py-3"><div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1"><span className="font-semibold">{dateHeure.format(new Date(item.created_at))}</span><span className="max-w-full truncate text-xs text-doux">{item.fichier_nom}</span></div><p className="mt-1 text-xs leading-5"><span className="font-semibold text-vert">{item.nouvelles} nouvelles</span> · {item.lignes_lues} lues · {item.deja_importees} déjà importées · {item.rejetees} rejetées{item.identiques_dans_fichier ? ` · ${item.identiques_dans_fichier} doublons dans le fichier` : ""}</p>{rejets.length ? <details className="mt-2 text-xs"><summary className="cursor-pointer text-doux">Voir {rejets.length} ligne{rejets.length > 1 ? "s" : ""} rejetée{rejets.length > 1 ? "s" : ""}</summary><ul className="mt-2 flex flex-col gap-1 font-mono">{rejets.slice(0, 50).map((rejet) => <li key={`${item.id}-${rejet.ligne}`}>Ligne {rejet.ligne} : {rejet.raison}</li>)}</ul></details> : null}</li>; })}</ul>}
      </section>
    </div>
  );
}
