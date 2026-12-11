"use client";

import { useState } from "react";
import type { Situation } from "@/lib/anglais/pratique";
import { BoutonEcouter } from "../voix";

const CRITERES = [
  "J'ai répondu à la question posée",
  "J'ai donné au moins un exemple concret",
  "J'ai parlé sans m'arrêter longtemps",
  "J'ai utilisé des phrases complètes",
];

export function ExerciceOral({ situation }: { situation: Situation }) {
  const [modele, setModele] = useState(false);
  return (
    <article className="flex flex-col gap-3 border-t border-filet pt-6">
      <p className="font-serif text-xl leading-7">{situation.consigne}</p>
      <BoutonEcouter texte={situation.consigne} libelle="Écouter la consigne" />
      <ul className="list-disc pl-5 text-sm text-doux">
        {situation.pistes.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
      <label htmlFor={`reponse-${situation.id}`} className="text-sm text-doux">
        Ta réponse (facultatif, reste sur ton appareil)
      </label>
      <textarea
        id={`reponse-${situation.id}`}
        rows={4}
        lang="en"
        className="rounded border border-filet bg-transparent p-3 text-base outline-none focus:border-vert"
      />
      <button type="button" onClick={() => setModele((v) => !v)} className="self-start text-sm text-vert underline underline-offset-2">
        {modele ? "Masquer la réponse modèle" : "Voir une réponse modèle"}
      </button>
      {modele ? (
        <div className="flex flex-col gap-3 rounded bg-surligneur px-4 py-3">
          <p className="text-sm leading-6">{situation.modele}</p>
          <BoutonEcouter texte={situation.modele} libelle="Écouter le modèle" />
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 text-sm font-semibold">Mon auto-évaluation</legend>
            {CRITERES.map((c) => (
              <label key={c} className="flex items-center gap-3 text-sm">
                <input type="checkbox" className="size-5 accent-[var(--vert)]" />
                {c}
              </label>
            ))}
          </fieldset>
        </div>
      ) : null}
    </article>
  );
}
