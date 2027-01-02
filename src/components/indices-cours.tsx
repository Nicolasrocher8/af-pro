import type { IndicePhase } from "@/lib/stats/indice";

const COULEURS = ["#c7331c", "#dc431f", "#e75d1b", "#ed7b19", "#e89b12", "#c2a20d", "#91a91a", "#639e2e", "#32844a", "#17664a"];

function couleur(valeur: number | null) {
  if (valeur === null) return "var(--filet)";
  return COULEURS[Math.min(9, Math.floor(Math.max(0, Math.min(100, valeur)) / 10))];
}

export function IndicesCours({ phases }: { phases: IndicePhase[] | null }) {
  return (
    <section className="rounded-2xl border border-filet bg-carte p-4 sm:p-5" aria-labelledby="indices-cours">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[0.65rem] font-bold tracking-[.14em] text-ocre uppercase">Ton suivi</p>
          <h2 id="indices-cours" className="mt-1 font-serif text-lg font-semibold">Indices de préparation</h2>
        </div>
        <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-jaune text-sm font-bold text-encre">✦</span>
      </div>
      <p className="mt-1 text-xs leading-5 text-doux">Repères d’entraînement, sur 100.</p>
      <ul className="mt-4 flex flex-col gap-2">
        {["psy0", "psy1", "psy2"].map((id) => {
          const phase = phases?.find((item) => item.id === id);
          const teinte = couleur(phase?.valeur ?? null);
          return (
            <li key={id} className="rounded-xl bg-surligneur/70 px-3 py-2.5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-semibold">{phase?.nom ?? id.toUpperCase()}</span>
                <span className="font-mono text-sm font-bold" style={{ color: teinte }}>
                  {phase?.valeur === null || !phase ? "—" : `${phase.valeur}/100`}
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-filet/70" role="progressbar" aria-label={`Indice ${phase?.nom ?? id.toUpperCase()}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={phase?.valeur ?? 0} aria-valuetext={phase?.valeur === null || !phase ? "Pas encore mesuré" : `${phase.valeur} sur 100`}>
                <span className="block h-full rounded-full transition-[width] duration-500" style={{ width: `${phase?.valeur ?? 0}%`, backgroundColor: teinte }} />
              </div>
              <p className="mt-1.5 text-[0.68rem] leading-4 text-doux">
                {phase ? `${phase.partMesuree}% des critères mesurés` : "Importe tes résultats pour commencer"}
              </p>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-[0.68rem] leading-4 text-doux">Ces indices ne prédisent pas ta réussite aux sélections.</p>
      <a href="/resultats" className="mt-3 inline-flex min-h-9 items-center text-xs font-semibold text-bleu underline underline-offset-2">Voir le détail des résultats →</a>
    </section>
  );
}
