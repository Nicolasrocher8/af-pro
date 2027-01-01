"use client";

import { useEffect, useState } from "react";
import { textes } from "@/i18n";

type Apparence = "systeme" | "clair" | "sombre";
const CLE_APPARENCE = "mycadet-theme";
const t = textes().profil;

function appliquerApparence(choix: Apparence) {
  const sombre = choix === "sombre" || (choix === "systeme" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = sombre ? "sombre" : "clair";
}

export function ChoixApparence() {
  const [choix, setChoix] = useState<Apparence>("systeme");

  useEffect(() => {
    const enregistre = localStorage.getItem(CLE_APPARENCE);
    const valeur: Apparence = enregistre === "clair" || enregistre === "sombre" ? enregistre : "systeme";
    setChoix(valeur);
    appliquerApparence(valeur);

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const actualiser = () => {
      if ((localStorage.getItem(CLE_APPARENCE) ?? "systeme") === "systeme") appliquerApparence("systeme");
    };
    media.addEventListener("change", actualiser);
    return () => media.removeEventListener("change", actualiser);
  }, []);

  function changer(valeur: Apparence) {
    setChoix(valeur);
    localStorage.setItem(CLE_APPARENCE, valeur);
    appliquerApparence(valeur);
  }

  return (
    <section className="flex flex-col gap-3 rounded-3xl border border-filet bg-carte p-5 sm:p-6" aria-labelledby="titre-apparence">
      <div>
        <h3 id="titre-apparence" className="font-serif text-xl font-semibold">{t.theme}</h3>
        <p className="mt-1 text-sm leading-5 text-doux">Choisis les couleurs de MyCadet sur cet appareil.</p>
      </div>
      <label className="flex max-w-md flex-col gap-2 text-sm font-semibold" htmlFor="choix-apparence">
        {t.theme}
        <select id="choix-apparence" value={choix} onChange={(event) => changer(event.target.value as Apparence)}>
          <option value="systeme">{t.themes.systeme}</option>
          <option value="clair">{t.themes.clair}</option>
          <option value="sombre">{t.themes.sombre}</option>
        </select>
      </label>
    </section>
  );
}
