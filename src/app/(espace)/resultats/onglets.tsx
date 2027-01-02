"use client";

import { createContext, useContext, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import styles from "./resultats.module.css";

const ONGLETS = [
  { id: "synthese", label: "Synthèse" },
  { id: "phases", label: "Phases" },
  { id: "aptitudes", label: "Aptitudes" },
  { id: "epreuves", label: "Chaque épreuve" },
  { id: "activite", label: "Activité" },
  { id: "exports", label: "Exports" },
] as const;

type IdOnglet = (typeof ONGLETS)[number]["id"];
const OngletActif = createContext<IdOnglet | null>(null);

export function OngletsResultats({ children }: { children: ReactNode }) {
  const [actif, setActif] = useState<IdOnglet>("synthese");
  const boutons = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const synchroniserHash = () => {
      const cible = window.location.hash.slice(1);
      const id = cible === "imports" || cible === "import-pilotest" ? "exports" : cible;
      if (ONGLETS.some((onglet) => onglet.id === id)) setActif(id as IdOnglet);
    };
    synchroniserHash();
    window.addEventListener("hashchange", synchroniserHash);
    return () => window.removeEventListener("hashchange", synchroniserHash);
  }, []);

  useEffect(() => {
    const cible = window.location.hash.slice(1);
    const id = cible === "imports" || cible === "import-pilotest" ? "exports" : cible;
    if (cible && ONGLETS.some((onglet) => onglet.id === id) && actif === id) {
      requestAnimationFrame(() => document.getElementById(cible)?.scrollIntoView({ block: "start" }));
    }
  }, [actif]);

  function toucheClavier(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let prochain: number | null = null;
    if (event.key === "ArrowRight") prochain = (index + 1) % ONGLETS.length;
    if (event.key === "ArrowLeft") prochain = (index - 1 + ONGLETS.length) % ONGLETS.length;
    if (event.key === "Home") prochain = 0;
    if (event.key === "End") prochain = ONGLETS.length - 1;
    if (prochain === null) return;
    event.preventDefault();
    setActif(ONGLETS[prochain].id);
    boutons.current[prochain]?.focus();
  }

  return (
    <OngletActif.Provider value={actif}>
      <nav aria-label="Sections des résultats" role="tablist" className="flex gap-2 overflow-x-auto border-b border-filet pb-2 text-sm">
        {ONGLETS.map((onglet, index) => (
          <button
            key={onglet.id}
            ref={(element) => { boutons.current[index] = element; }}
            id={`onglet-resultats-${onglet.id}`}
            type="button"
            role="tab"
            aria-selected={actif === onglet.id}
            aria-controls={`panneau-resultats-${onglet.id}`}
            tabIndex={actif === onglet.id ? 0 : -1}
            onClick={() => setActif(onglet.id)}
            onKeyDown={(event) => toucheClavier(event, index)}
            className={`whitespace-nowrap rounded-full px-3 py-2 transition-colors ${actif === onglet.id ? "bg-surligneur font-semibold text-encre" : "text-doux hover:bg-surligneur"}`}
          >
            {onglet.label}
          </button>
        ))}
      </nav>
      <div className="flex flex-col gap-5">{children}</div>
    </OngletActif.Provider>
  );
}

export function PanneauResultats({ id, children }: { id: IdOnglet; children: ReactNode }) {
  const actif = useContext(OngletActif);
  if (actif === null) throw new Error("PanneauResultats doit être placé dans OngletsResultats.");
  return (
    <div id={`panneau-resultats-${id}`} role="tabpanel" aria-labelledby={`onglet-resultats-${id}`} tabIndex={0} hidden={actif !== id} className={`pt-1 outline-none ${actif === id ? styles.panneauActif : ""}`}>
      {children}
    </div>
  );
}
