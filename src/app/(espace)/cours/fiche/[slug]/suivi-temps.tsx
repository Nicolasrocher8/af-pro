"use client";

import { useEffect } from "react";
import { enregistrerTempsPsy2 } from "./actions";

/** Compte seulement le temps où la fiche PSY2 est visible à l'écran. */
export function SuiviTempsPsy2({ contenuId }: { contenuId: string }) {
  useEffect(() => {
    let cumuleMs = 0;
    let debutActif: number | null = document.visibilityState === "visible" ? performance.now() : null;

    const enregistrer = () => {
      const maintenant = performance.now();
      if (debutActif !== null) {
        cumuleMs += maintenant - debutActif;
        debutActif = maintenant;
      }
      const entier = Math.floor(cumuleMs / 1000);
      if (entier < 15) return;
      const secondes = Math.min(45, entier);
      cumuleMs -= secondes * 1000;
      void enregistrerTempsPsy2(contenuId, secondes).catch(() => undefined);
    };

    const visibiliteChangee = () => {
      if (document.visibilityState === "hidden") {
        if (debutActif !== null) {
          cumuleMs += performance.now() - debutActif;
          debutActif = null;
        }
        enregistrer();
      } else if (debutActif === null) {
        debutActif = performance.now();
      }
    };

    const intervalle = window.setInterval(enregistrer, 30000);
    document.addEventListener("visibilitychange", visibiliteChangee);
    return () => {
      window.clearInterval(intervalle);
      document.removeEventListener("visibilitychange", visibiliteChangee);
      if (debutActif !== null) {
        cumuleMs += performance.now() - debutActif;
        debutActif = null;
      }
      enregistrer();
    };
  }, [contenuId]);

  return null;
}
