"use client";

import { useEffect, useState } from "react";

const CLE = "mycadet-parcours-cours-consultes-v1";
const PARCOURS = ["psy0", "psy1", "psy2", "culture"] as const;
type Parcours = (typeof PARCOURS)[number];

function lireParcours(): Parcours[] {
  try {
    const valeur: unknown = JSON.parse(localStorage.getItem(CLE) ?? "[]");
    return Array.isArray(valeur)
      ? PARCOURS.filter((parcours) => valeur.includes(parcours))
      : [];
  } catch {
    return [];
  }
}

export function MarquerParcoursConsulte({ parcours }: { parcours: Parcours }) {
  useEffect(() => {
    try {
      const consultes = lireParcours();
      if (!consultes.includes(parcours)) {
        localStorage.setItem(CLE, JSON.stringify([...consultes, parcours]));
      }
    } catch {
      // Le suivi reste facultatif si le navigateur bloque le stockage local.
    }
  }, [parcours]);

  return null;
}

export function ProgressionCours() {
  const [consultes, setConsultes] = useState<Parcours[]>([]);

  useEffect(() => {
    setConsultes(lireParcours());
  }, []);

  const pourcentage = (consultes.length / PARCOURS.length) * 100;

  return (
    <section aria-labelledby="progression-cours" className="rounded-2xl border border-filet bg-carte p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="progression-cours" className="font-serif text-xl font-medium">Ta progression</h2>
        <p className="text-sm font-semibold text-bleu">{consultes.length} sur {PARCOURS.length} parcours consultés</p>
      </div>
      <div
        className="mt-3 h-2.5 overflow-hidden rounded-full bg-surligneur"
        role="progressbar"
        aria-label="Parcours de cours consultés"
        aria-valuemin={0}
        aria-valuemax={PARCOURS.length}
        aria-valuenow={consultes.length}
      >
        <div className="h-full rounded-full bg-bleu transition-[width] duration-500" style={{ width: `${pourcentage}%` }} />
      </div>
      <p className="mt-2 text-xs leading-5 text-doux">Un parcours est compté quand tu ouvres sa page. Ton suivi est conservé sur cet appareil.</p>
    </section>
  );
}
