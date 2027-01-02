"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const EVENEMENT_IMPORT = "mycadet:import-enregistre";

export function signalerImportEnregistre() {
  window.dispatchEvent(new Event(EVENEMENT_IMPORT));
}

export function RappelImport({ jamais, ancien }: { jamais: boolean; ancien: boolean }) {
  const [aJour, setAJour] = useState(false);

  useEffect(() => {
    const terminer = () => setAJour(true);
    window.addEventListener(EVENEMENT_IMPORT, terminer);
    return () => window.removeEventListener(EVENEMENT_IMPORT, terminer);
  }, []);

  if (!ancien || aJour) return null;

  const titre = jamais ? "Ajoute tes premiers résultats" : "Mets tes résultats à jour";
  const texte = jamais
    ? "Importe ton premier export Pilotest pour afficher tes résultats et activer ton suivi personnalisé."
    : "Ton suivi a plus de deux semaines. Importe un nouvel export Pilotest pour actualiser tes scores, tendances et recommandations.";

  return (
    <aside
      role="status"
      aria-label="Alerte de mise à jour des résultats"
      className="rappel-import -mb-4 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-corail/40 bg-corail/10 px-3 py-2.5 sm:flex-nowrap sm:gap-3"
    >
      <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full bg-corail text-xs font-extrabold text-white">!</span>
      <div className="min-w-0 flex-1">
        <h2 className="text-sm font-bold leading-5">{titre}</h2>
        <p className="text-xs leading-4 text-doux">{texte}</p>
      </div>
      <Link
        href="/resultats#import-pilotest"
        className="inline-flex min-h-9 shrink-0 items-center justify-center rounded-lg bg-corail px-3 text-xs font-bold text-white transition hover:brightness-95"
      >
        Importer
      </Link>
    </aside>
  );
}
