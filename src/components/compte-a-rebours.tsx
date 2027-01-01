"use client";

import { useSyncExternalStore } from "react";
import { decomposer } from "@/lib/programme/echeances";

function abonner(changement: () => void) {
  const t = setInterval(changement, 1000);
  return () => clearInterval(t);
}

/** Temps restant en jours, heures, minutes, secondes. Rendu côté navigateur seulement (l'heure change chaque seconde). */
export function CompteARebours({ cible }: { cible: string }) {
  const seconde = useSyncExternalStore(abonner, () => Math.floor(Date.now() / 1000), () => null);
  const r = seconde === null ? null : decomposer(new Date(cible).getTime() - seconde * 1000);
  const cases: [string, string, string][] = [
    ["jours", r ? String(r.j) : "---", "text-bleu"],
    ["heures", r ? String(r.h).padStart(2, "0") : "--", "text-vert"],
    ["minutes", r ? String(r.min).padStart(2, "0") : "--", "text-ocre"],
    ["secondes", r ? String(r.s).padStart(2, "0") : "--", "text-erreur"],
  ];
  return (
    <div className="grid grid-cols-4 gap-2 sm:gap-3" role="timer" aria-live="off" aria-label="Temps restant avant la première épreuve">
      {cases.map(([unite, valeur, couleur]) => (
        <span key={unite} className="flex min-w-0 flex-col items-center gap-1.5">
          <span key={valeur} className={`compte-rebours__chiffres w-full text-center text-[1.55rem] font-bold tabular-nums sm:text-4xl ${couleur}`}>
            {valeur}
          </span>
          <span className="text-[0.58rem] font-bold tracking-wider text-encre/70 uppercase sm:text-xs">{unite}</span>
        </span>
      ))}
    </div>
  );
}
