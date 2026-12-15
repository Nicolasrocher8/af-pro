import type { StatsEpreuve } from "@/lib/stats/calculs";
import { estimerTempsPilotest } from "@/lib/stats/temps-pilotest";
import { NombreAnime } from "@/components/compteurs-animes";

type Epreuves = Pick<StatsEpreuve, "epreuve" | "tentatives">[];

export function CarteTempsPilotest({ epreuves }: { epreuves: Epreuves }) {
  const temps = estimerTempsPilotest(epreuves);
  const minutes = temps.tentatives === 0 ? 0 : Math.max(1, Math.round(temps.secondes / 60));

  return (
    <section className="flex items-center gap-4 rounded-lg border border-filet bg-carte p-5 sm:p-6" aria-labelledby="titre-temps-pilotest">
      <div aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-full bg-jaune text-encre">
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      </div>
      <div className="min-w-0">
        <h2 id="titre-temps-pilotest" className="text-sm font-bold tracking-wide text-doux uppercase">Ton temps passé sur Pilotest</h2>
        <p className="mt-1 font-serif text-3xl font-semibold tabular-nums text-encre" aria-label={temps.libelle}>
          <NombreAnime valeur={minutes} mode="temps" delai={450} />
        </p>
        {temps.tentatives === 0 ? <p className="mt-1 text-xs leading-5 text-doux">Importe tes résultats Pilotest pour démarrer l’estimation.</p> : null}
      </div>
    </section>
  );
}
