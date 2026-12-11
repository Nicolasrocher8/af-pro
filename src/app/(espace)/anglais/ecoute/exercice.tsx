"use client";

import { useState } from "react";
import type { Ecoute } from "@/lib/anglais/pratique";
import { BoutonEcouter } from "../voix";

export function ExerciceEcoute({ ecoute }: { ecoute: Ecoute }) {
  const [reponses, setReponses] = useState<Record<number, number>>({});
  const [texteVisible, setTexteVisible] = useState(false);
  return (
    <article className="flex flex-col gap-4 border-t border-filet pt-6">
      <div className="flex flex-wrap items-baseline gap-x-3">
        <h2 className="font-serif text-2xl font-medium">{ecoute.titre}</h2>
        <span className="font-mono text-xs text-doux">{ecoute.niveau}</span>
      </div>
      <div className="flex flex-wrap gap-2">
        <BoutonEcouter texte={ecoute.texte} />
        <BoutonEcouter texte={ecoute.texte} libelle="Plus lentement" vitesse={0.75} />
      </div>
      <ol className="flex flex-col gap-4">
        {ecoute.questions.map((q, i) => {
          const choisi = reponses[i];
          return (
            <li key={i} className="flex flex-col gap-2">
              <p className="text-base">{q.enonce}</p>
              {q.choix.map((c, j) => {
                const marque = choisi === undefined ? "border-filet" : j === q.bonne ? "border-vert bg-surligneur" : j === choisi ? "border-erreur" : "border-filet";
                return (
                  <button
                    key={j}
                    type="button"
                    disabled={choisi !== undefined}
                    onClick={() => setReponses((r) => ({ ...r, [i]: j }))}
                    className={`min-h-11 rounded-lg border px-3 py-2 text-left text-base ${marque}`}
                  >
                    {c}
                  </button>
                );
              })}
            </li>
          );
        })}
      </ol>
      <button type="button" onClick={() => setTexteVisible((v) => !v)} className="self-start text-sm text-vert underline underline-offset-2">
        {texteVisible ? "Masquer le texte" : "Lire le texte"}
      </button>
      {texteVisible ? <p className="max-w-prose rounded bg-surligneur px-4 py-3 text-sm leading-6">{ecoute.texte}</p> : null}
    </article>
  );
}
