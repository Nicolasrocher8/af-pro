"use client";

import { useSyncExternalStore } from "react";
import { NOMS_TENUES, PersonnagePilote, TENUES, type Pose, type Teint, type Tenue } from "@/components/personnage-pilote";

const CLE = "mycadet-tenue";
const EVENEMENT = "mycadet-tenue";

function lire(): Tenue {
  try {
    const valeur = window.localStorage.getItem(CLE);
    return (TENUES as readonly string[]).includes(valeur ?? "") ? (valeur as Tenue) : "uniforme";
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

/** Personnage du Carnet : un appui change sa tenue (choix gardé sur cet appareil). */
export function PersonnageCarnet({ pilote, teint, pose, titre }: { pilote: "femme" | "homme"; teint: Teint; pose: Pose; titre: string }) {
  const tenue = useSyncExternalStore(abonner, lire, () => "uniforme" as Tenue);
  const suivante = TENUES[(TENUES.indexOf(tenue) + 1) % TENUES.length];

  const changer = () => {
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
