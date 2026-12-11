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
  const cases: [string, number | undefined][] = [
    ["jours", r?.j],
    ["h", r?.h],
    ["min", r?.min],
    ["s", r?.s],
  ];
  return (
    <p className="flex items-baseline gap-3 font-mono" role="timer" aria-live="off">
      {cases.map(([unite, v]) => (
        <span key={unite} className="flex items-baseline gap-1">
          <span className="text-3xl font-semibold tabular-nums sm:text-4xl">
            {v === undefined ? "--" : unite === "jours" ? v : String(v).padStart(2, "0")}
          </span>
          <span className="text-xs text-doux">{unite}</span>
        </span>
      ))}
    </p>
  );
}
