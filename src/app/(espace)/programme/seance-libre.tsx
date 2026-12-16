"use client";

import { useState } from "react";
import { construireProgramme, DUREES_SEANCE, type ADecouvrir, type EpreuveProgramme, type Seance } from "@/lib/programme/programme";
import { lienPilotest } from "@/lib/programme/liens-pilotest";

export function SeanceLibre({
  epreuves,
  aDecouvrir,
  aujourdhui,
}: {
  epreuves: EpreuveProgramme[];
  aDecouvrir: ADecouvrir[];
  aujourdhui: string;
}) {
  const [minutes, setMinutes] = useState<number>(30);
  const [seance, setSeance] = useState<Seance | null>(null);

  function proposerSeance() {
    const proposition = construireProgramme(
      epreuves,
      aDecouvrir,
      { seancesParSemaine: 1, minutesParSeance: minutes },
      new Set(),
      aujourdhui,
    ).seances[0];
    setSeance(proposition ?? null);
  }

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-bleu/20 bg-bleu/5 p-4 sm:p-5" aria-labelledby="titre-seance-libre">
      <div>
        <h2 id="titre-seance-libre" className="font-serif text-2xl font-medium">J&apos;ai du temps maintenant</h2>
        <p className="mt-1 text-sm leading-5 text-doux">Choisis le temps que tu as : MyCadet te propose quoi travailler tout de suite.</p>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="duree-session-libre" className="text-sm text-doux">Mon créneau</label>
          <select
            id="duree-session-libre"
            value={minutes}
            onChange={(event) => setMinutes(Number(event.target.value))}
            className="min-h-11 w-full rounded-md border border-filet bg-carte px-3 text-base text-encre sm:w-40"
          >
            {DUREES_SEANCE.map((duree) => <option key={duree} value={duree}>{duree} minutes</option>)}
          </select>
        </div>
        <button
          type="button"
          onClick={proposerSeance}
          className="min-h-11 rounded-full bg-bleu px-5 text-sm font-semibold text-white transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bleu"
        >
          Me proposer une séance
        </button>
      </div>

      {seance ? (
        <div className="flex flex-col gap-3 rounded-lg border border-filet bg-carte p-4" aria-live="polite">
          <div>
            <h3 className="font-serif text-xl font-medium">Ta séance de {seance.minutes} min</h3>
            <p className="text-xs text-doux">Une proposition basée sur tes résultats et les épreuves que tu n&apos;as pas encore travaillées.</p>
          </div>
          {seance.epreuves.length ? (
            <ol className="flex flex-col divide-y divide-filet border-y border-filet">
              {seance.epreuves.map((epreuve, index) => {
                const lien = lienPilotest(epreuve.nom);
                return (
                  <li key={`${epreuve.nom}-${index}`} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                    <div className="min-w-0">
                      <p className="font-medium text-encre">{index + 1}. {epreuve.nom}</p>
                      <p className="text-xs text-doux">{epreuve.pourquoi}</p>
                    </div>
                    <a
                      href={lien.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-9 self-start rounded-full border border-bleu/30 px-3 py-2 text-xs font-semibold text-bleu hover:bg-bleu/5 sm:shrink-0"
                    >
                      {lien.action} <span aria-hidden="true">↗</span>
                    </a>
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="text-sm text-doux">Importe un premier résultat pour que le programme puisse choisir des exercices adaptés.</p>
          )}
          <p className="text-xs leading-5 text-doux">Cette séance libre ne modifie pas ton calendrier hebdomadaire. Tu peux refaire tes exercices sur Pilotest et importer ensuite les nouveaux résultats.</p>
        </div>
      ) : null}
    </section>
  );
}
