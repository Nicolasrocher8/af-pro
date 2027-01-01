import type { Metadata } from "next";
import Link from "next/link";
import { chargerStats } from "@/lib/stats/donnees";
import { compterMedaillesObtenues, construireSeriesMedailles, TOTAL_MEDAILLES } from "@/lib/stats/medailles";

export const metadata: Metadata = { title: "Médailles" };

const symboles: Record<string, string> = {
  indice: "✦",
  tentatives: "✈",
  epreuves: "◈",
  semaines: "◎",
};

function libelleValeur(valeur: number, unite: string) {
  return `${valeur} ${unite}${valeur === 1 ? "" : unite === "épreuve" ? "s" : unite === "semaine" ? "s" : unite === "tentative" ? "s" : "s"}`;
}

export default async function MedaillesPage() {
  const stats = await chargerStats();
  const series = construireSeriesMedailles(stats);
  const obtenues = compterMedaillesObtenues(series);

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <Link href="/resultats" className="self-start text-sm text-doux underline underline-offset-2">← Retour aux résultats</Link>
        <h1 className="font-serif text-3xl font-medium sm:text-4xl">Mes médailles</h1>
        <p className="text-sm text-doux">{obtenues} médaille{obtenues === 1 ? "" : "s"} obtenue{obtenues === 1 ? "" : "s"} sur {TOTAL_MEDAILLES}. Elles récompensent tes étapes de préparation.</p>
      </header>

      <p className="rounded-lg border border-filet bg-carte p-4 text-sm text-doux">
        Ces médailles suivent ton entraînement, tes résultats et ta régularité. L’indice de préparation est un repère de travail : il ne prédit pas tes chances de réussite aux sélections.
      </p>

      <div className="flex flex-col gap-8">
        {series.map((serie) => (
          <section key={serie.id} className="flex flex-col gap-4" aria-labelledby={`medaille-${serie.id}`}>
            <div>
              <h2 id={`medaille-${serie.id}`} className="font-serif text-2xl font-medium">{serie.titre}</h2>
              <p className="mt-1 text-sm text-doux">{serie.description}</p>
            </div>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {serie.paliers.map((palier, index) => {
                const acquise = serie.valeur !== null && serie.valeur >= palier.seuil;
                const valeur = serie.valeur;
                const progression = valeur === null ? 0 : Math.min(100, Math.round((valeur / palier.seuil) * 100));
                return (
                  <li key={palier.nom} className={`flex min-h-48 flex-col items-center justify-between gap-3 rounded-xl border p-4 text-center ${acquise ? "border-vert/50 bg-carte" : "border-filet bg-carte/60"}`}>
                    <div className={`grid size-20 place-items-center rounded-full border-[3px] text-3xl ${acquise ? "border-vert bg-vert/10 text-vert" : "border-filet text-doux opacity-50"}`} aria-hidden="true">
                      <span className="relative">{symboles[serie.id]}<span className="absolute -bottom-4 left-1/2 -translate-x-1/2 text-xs font-bold">{index + 1}</span></span>
                    </div>
                    <div>
                      <h3 className="font-semibold">{palier.nom}</h3>
                      <p className="text-sm text-doux">{libelleValeur(palier.seuil, serie.unite)}</p>
                      <p className="mt-1 text-xs text-doux">{acquise ? "Obtenue" : valeur === null ? "À débloquer" : `${valeur} / ${palier.seuil}`}</p>
                    </div>
                    {!acquise ? <div className="h-1.5 w-full overflow-hidden rounded-full bg-surligneur" role="progressbar" aria-label={`Progression vers ${palier.nom}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progression}><div className="h-full rounded-full bg-vert" style={{ width: `${progression}%` }} /></div> : <span className="text-xs font-semibold text-vert">✓ Validée</span>}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
