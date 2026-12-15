import type { Indice, IndicePhase } from "@/lib/stats/indice";

const COULEURS_INDICE = ["#c7331c", "#dc431f", "#e75d1b", "#ed7b19", "#e89b12", "#c2a20d", "#91a91a", "#639e2e", "#32844a", "#17664a"];

function couleurIndice(valeur: number | null) {
  if (valeur === null) return null;
  const palier = Math.min(9, Math.floor(Math.max(0, Math.min(100, valeur)) / 10));
  return COULEURS_INDICE[palier];
}

/** Anneau de progression avec valeur textuelle pour rester lisible sans couleur. */
function Anneau({ valeur, nom }: { valeur: number | null; nom: string }) {
  const rayon = 44;
  const perimetre = 2 * Math.PI * rayon;
  const rempli = valeur === null ? 0 : (perimetre * valeur) / 100;
  const couleur = couleurIndice(valeur);
  return (
    <div className="relative size-28 shrink-0" role="img" aria-label={`${nom} : ${valeur === null ? "non mesuré" : `${valeur} sur 100`}`}>
      <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden>
        <circle cx="50" cy="50" r={rayon} fill="none" stroke="currentColor" strokeWidth="7" className="text-filet" />
        {valeur === null ? null : (
          <circle
            cx="50"
            cy="50"
            r={rayon}
            fill="none"
            stroke="currentColor"
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={`${rempli} ${perimetre}`}
            className="transition-[stroke-dasharray] duration-700"
            stroke={couleur ?? undefined}
          />
        )}
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-3xl font-semibold leading-none" style={couleur ? { color: couleur } : undefined}>{valeur ?? "—"}</span>
        <span className="mt-1 font-mono text-xs text-doux">/ 100</span>
      </span>
    </div>
  );
}

function CartePhase({ phase }: { phase: IndicePhase }) {
  return (
    <li className="flex flex-col gap-4 rounded-lg border border-filet bg-carte p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-semibold tracking-wider text-ocre uppercase">Préparation</p>
          <h3 className="font-serif text-2xl font-medium">{phase.nom}</h3>
        </div>
        <Anneau valeur={phase.valeur} nom={phase.nom} />
      </div>
      <p className="text-xs leading-5 text-doux">{phase.detail}</p>
      <ul className="flex flex-col gap-3 border-t border-filet pt-3">
        {phase.criteres.map((c) => (
          <li key={c.nom} className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-2 text-sm">
              <span className="font-semibold">{c.nom}</span>
              <span
                className="rounded px-1.5 py-0.5 font-mono font-semibold"
                style={couleurIndice(c.valeur) ? { color: couleurIndice(c.valeur)!, backgroundColor: `color-mix(in srgb, ${couleurIndice(c.valeur)} 13%, white)` } : undefined}
              >
                {c.valeur === null ? "à mesurer" : `${c.valeur} / 100`}
              </span>
            </div>
            {c.valeur === null ? null : (
              <span className="relative block h-1.5 w-full overflow-hidden rounded-full bg-filet" aria-hidden>
                <span className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${c.valeur}%`, backgroundColor: couleurIndice(c.valeur) ?? undefined }} />
              </span>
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
          Trois indices de préparation
        </h2>
        <p className="text-sm leading-5 text-doux">Scores d&apos;entraînement fondés sur tes données, pas des probabilités de réussite.</p>
      </div>
      <div aria-label="Échelle de couleur : rouge pour les indices bas, vert pour les indices élevés, avec une couleur différente par palier de 10 points" className="flex flex-col gap-1.5">
        <div className="grid grid-cols-10 gap-1" aria-hidden>
          {COULEURS_INDICE.map((couleur, i) => <span key={couleur} className="h-2 rounded-full" style={{ backgroundColor: couleur }} title={`${i * 10}–${i === 9 ? 100 : i * 10 + 9}`} />)}
        </div>
        <div className="flex justify-between text-[0.7rem] text-doux"><span>0 · bas</span><span>Couleur différente tous les 10 points</span><span>100 · haut</span></div>
      </div>
      <ul className="grid gap-3 md:grid-cols-3">
        {indice.phases.map((phase) => <CartePhase key={phase.id} phase={phase} />)}
      </ul>
      <p className="text-xs leading-5 text-doux">
        PSY0 et PSY1 reprennent les médianes de tes 5 dernières Stanines. PSY2 combine ton niveau d&apos;anglais avec le temps actif sur les fiches PSY2.
        {indice.phases.find((p) => p.id === "psy2")?.partMesuree !== 100 ? " Les critères encore sans données sont signalés." : ""}
      </p>
    </section>
  );
}
