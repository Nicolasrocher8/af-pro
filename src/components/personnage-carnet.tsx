"use client";

import { useState, useSyncExternalStore, useTransition } from "react";
import { PersonnagePilote, type Pose, type Teint } from "@/components/personnage-pilote";
import { NOMS_TENUES, TENUES, tenueValide, type Tenue } from "@/lib/avatar/tenue";
import { enregistrerTenue } from "@/app/(espace)/actions-tenue";

const CLE = "mycadet-tenue";
const EVENEMENT = "mycadet-tenue";

function lireLocal(): Tenue {
  try {
    return tenueValide(window.localStorage.getItem(CLE));
  } catch {
    return "uniforme";
  }
}

function abonner(rappel: () => void) {
  window.addEventListener("storage", rappel);
  window.addEventListener(EVENEMENT, rappel);
  return () => {
    window.removeEventListener("storage", rappel);
    window.removeEventListener(EVENEMENT, rappel);
  };
}

/**
 * Personnage du Carnet : un appui change sa tenue.
 * Avec `tenueCompte`, le choix est enregistré dans le profil ; sinon (démo), il reste sur l'appareil.
 */
export function PersonnageCarnet({
  pilote,
  teint,
  pose,
  titre,
  tenueCompte,
}: {
  pilote: "femme" | "homme";
  teint: Teint;
  pose: Pose;
  titre: string;
  tenueCompte?: Tenue;
}) {
  const locale = useSyncExternalStore(abonner, lireLocal, () => "uniforme" as Tenue);
  const [duCompte, setDuCompte] = useState<Tenue | undefined>(tenueCompte);
  const [, demarrer] = useTransition();
  const tenue = tenueCompte ? (duCompte ?? tenueCompte) : locale;
  const suivante = TENUES[(TENUES.indexOf(tenue) + 1) % TENUES.length];

  const changer = () => {
    if (tenueCompte) {
      const avant = tenue;
      setDuCompte(suivante);
      demarrer(async () => {
        const { ok } = await enregistrerTenue(suivante);
        if (!ok) setDuCompte(avant);
      });
      return;
    }
    try {
      window.localStorage.setItem(CLE, suivante);
    } catch {
      /* stockage indisponible : la tenue change seulement le temps de la page */
    }
    window.dispatchEvent(new Event(EVENEMENT));
  };

  return (
    <button
      type="button"
      onClick={changer}
      className="carnet-hero__personnage personnage-carnet relative"
      aria-label={`${titre}. Tenue : ${NOMS_TENUES[tenue]}. Appuie pour passer à : ${NOMS_TENUES[suivante]}.`}
    >
      <PersonnagePilote key={tenue} pilote={pilote} teint={teint} pose={pose} tenue={tenue} className="personnage-carnet__dessin" />
      <span aria-hidden="true" className="personnage-carnet__etiquette">
        {NOMS_TENUES[tenue]}
      </span>
    </button>
  );
}
