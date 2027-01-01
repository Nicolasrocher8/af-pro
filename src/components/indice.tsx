import type { Indice, IndicePhase } from "@/lib/stats/indice";
import { AnneauAnime, BarreAnimee, NombreAnime } from "@/components/compteurs-animes";

const COULEURS_INDICE = ["#c7331c", "#dc431f", "#e75d1b", "#ed7b19", "#e89b12", "#c2a20d", "#91a91a", "#639e2e", "#32844a", "#17664a"];

function couleurIndice(valeur: number | null) {
  if (valeur === null) return null;
  const palier = Math.min(9, Math.floor(Math.max(0, Math.min(100, valeur)) / 10));
  return COULEURS_INDICE[palier];
}

function CartePhase({ phase, delai }: { phase: IndicePhase; delai: number }) {
  return (
    <li className="flex flex-col gap-4 rounded-lg border border-filet bg-carte p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-semibold tracking-wider text-ocre uppercase">Chance de réussite</p>
          <h3 className="font-serif text-2xl font-medium">{phase.nom}</h3>
        </div>
        <AnneauAnime valeur={phase.valeur} couleur={couleurIndice(phase.valeur)} nom={phase.nom} delai={delai} />
      </div>
      <p className="text-xs leading-5 text-doux">{phase.detail}</p>
      <ul className="flex flex-col gap-3 border-t border-filet pt-3">
        {phase.criteres.map((c, index) => (
          <li key={c.nom} className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-2 text-sm">
              <span className="font-semibold">{c.nom}</span>
              <span
                className="rounded px-1.5 py-0.5 font-mono font-semibold"
                style={couleurIndice(c.valeur) ? { color: couleurIndice(c.valeur)!, backgroundColor: `color-mix(in srgb, ${couleurIndice(c.valeur)} 13%, white)` } : undefined}
              >
                {c.valeur === null ? "à mesurer" : <><NombreAnime valeur={c.valeur} delai={delai + 250 + index * 100} /> / 100<span className="sr-only">{c.valeur} / 100</span></>}
              </span>
            </div>
            {c.valeur === null ? null : (
              <BarreAnimee valeur={c.valeur} couleur={couleurIndice(c.valeur) ?? "var(--vert)"} delai={delai + 300 + index * 100} />
            )}
            <p className="text-xs leading-5 text-doux">{c.detail}</p>
          </li>
        ))}
      </ul>
    </li>
  );
}

export function CarteIndice({ indice }: { indice: Indice }) {
  return (
    <section className="flex flex-col gap-4" aria-labelledby="titre-indice">
      <div className="flex flex-col gap-1">
        <h2 id="titre-indice" className="font-serif text-xl font-medium">
          Chance de réussite
        </h2>
        <p className="text-sm leading-5 text-doux">Des repères calculés à partir de tes résultats d&apos;entraînement. Ils suivent ta progression, mais ne prédisent pas tes chances de réussir la sélection.</p>
      </div>
      <div aria-label="Échelle de couleur : rouge pour les indices bas, vert pour les indices élevés, avec une couleur différente par palier de 10 points" className="flex flex-col gap-1.5">
        <div className="grid grid-cols-10 gap-1" aria-hidden>
          {COULEURS_INDICE.map((couleur, i) => <span key={couleur} className="h-2 rounded-full" style={{ backgroundColor: couleur }} title={`${i * 10}–${i === 9 ? 100 : i * 10 + 9}`} />)}
        </div>
        <div className="flex justify-between text-[0.7rem] text-doux"><span>0 · bas</span><span>100 · haut</span></div>
      </div>
      <ul className="grid gap-3 md:grid-cols-3">
        {indice.phases.map((phase, index) => <CartePhase key={phase.id} phase={phase} delai={index * 150} />)}
      </ul>
      <p className="text-xs leading-5 text-doux">
        PSY0 et PSY1 reprennent les médianes de tes 5 dernières Stanines. PSY2 résume les critères déjà enregistrés et le temps actif sur les fiches PSY2.
        {indice.phases.find((p) => p.id === "psy2")?.partMesuree !== 100 ? " Les critères encore sans données sont signalés." : ""}
      </p>
    </section>
  );
}
