"use client";

import { useState, useTransition } from "react";
import { cocherSeance } from "./programme/actions";

/** Coche (ou décoche) une séance depuis l'accueil ; la page se met à jour après l'enregistrement. */
export function BoutonSeance({ semaine, numero, faite }: { semaine: string; numero: number; faite: boolean }) {
  const [enCours, demarrer] = useTransition();
  const [erreur, setErreur] = useState(false);
  const basculer = () =>
    demarrer(async () => {
      setErreur(false);
      let enregistre = false;
      try {
        enregistre = await cocherSeance(semaine, numero, !faite);
      } catch {
        enregistre = false;
      }
      if (!enregistre) setErreur(true);
    });
  return (
    <span className="flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={basculer}
        disabled={enCours}
        className={faite
          ? "min-h-11 text-sm font-semibold text-bleu underline underline-offset-4 disabled:opacity-60"
          : "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-bleu px-5 py-2 text-sm font-semibold text-white transition hover:brightness-95 disabled:opacity-60"}
      >
        {enCours ? "Enregistrement…" : faite ? "Annuler" : <><span aria-hidden="true">✓</span> J’ai fait cette séance</>}
      </button>
      {erreur ? <span role="alert" className="text-xs text-erreur">L’enregistrement n’a pas marché. Réessaie dans un instant.</span> : null}
    </span>
  );
}
