"use client";

import { useState } from "react";

/* Les quatre niveaux de fiabilité : on en choisit un, la fiche d'exemple change. */
const NIVEAUX = [
  {
    code: "N1",
    nom: "Fait officiel ou documenté",
    origine: "Un document officiel ou une source publique que tu peux vérifier.",
    usage: "Tu peux t'appuyer dessus.",
    couleur: "var(--vert)",
  },
  {
    code: "N2",
    nom: "Témoignage direct",
    origine: "Un candidat qui a passé l'étape et raconte ce qu'il a vécu.",
    usage: "Utile, mais c'est une seule expérience : les choses peuvent changer.",
    couleur: "var(--ocre)",
  },
  {
    code: "N3",
    nom: "Avis partagé",
    origine: "Ce qui revient souvent dans les forums et les groupes de candidats.",
    usage: "À recouper avant d'en faire une règle.",
    couleur: "var(--ocre)",
  },
  {
    code: "N4",
    nom: "Hypothèse",
    origine: "Une déduction, faute de source plus solide.",
    usage: "À prendre avec prudence.",
    couleur: "var(--doux)",
  },
] as const;

export function Fiabilite() {
  const [choix, setChoix] = useState(0);
  const n = NIVEAUX[choix];
  return (
    <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div role="radiogroup" aria-label="Niveau de fiabilité" className="grid grid-cols-2 gap-2.5">
        {NIVEAUX.map((x, i) => {
          const actif = i === choix;
          return (
            <button
              key={x.code}
              type="button"
              role="radio"
              aria-checked={actif}
              onClick={() => setChoix(i)}
              className={`flex flex-col gap-1.5 rounded-[1.2rem] border p-4 text-left transition-all duration-300 ${actif ? "-translate-y-0.5 border-encre bg-carte shadow-[0_14px_30px_-20px_rgba(29,29,50,0.6)]" : "border-filet bg-carte/50 hover:border-encre/40"}`}
            >
              <span className="flex items-center gap-2">
                <span className="font-mono text-lg font-semibold">{x.code}</span>
                <span className="flex gap-0.5">
                  {[0, 1, 2, 3].map((k) => (
                    <span key={k} className="h-2.5 w-1.5 rounded-sm" style={{ background: k < 4 - i ? x.couleur : "var(--filet)" }} />
                  ))}
                </span>
              </span>
              <span className="text-sm leading-5 text-doux">{x.nom}</span>
            </button>
          );
        })}
      </div>

      <div aria-live="polite" className="rounded-[1.4rem] border border-filet bg-carte p-5 shadow-[0_20px_50px_-35px_rgba(29,29,50,0.6)]">
        <p className="text-xs font-semibold tracking-wider text-ocre uppercase">Exemple de fiche</p>
        <div key={choix} className="visite-texte mt-3 flex flex-col gap-4">
          <div className="flex flex-col gap-2 border-l-4 pl-3" style={{ borderColor: n.couleur }}>
            <span className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border px-2 py-0.5 font-mono text-xs font-semibold" style={{ borderColor: n.couleur }}>
                {n.code}
              </span>
              <span className="text-sm font-semibold">{n.nom}</span>
            </span>
            <span className="text-xs text-doux">Source et date affichées ici, en tête de fiche</span>
          </div>
          <div className="flex flex-col gap-1.5" aria-hidden>
            {[96, 88, 100, 72].map((l, i) => (
              <span key={i} className="h-2 rounded-full bg-filet" style={{ width: `${l}%` }} />
            ))}
          </div>
          <dl className="grid gap-3 text-sm leading-6 sm:grid-cols-2">
            <div>
              <dt className="font-semibold">D&apos;où ça vient</dt>
              <dd className="text-doux">{n.origine}</dd>
            </div>
            <div>
              <dt className="font-semibold">Comment l&apos;utiliser</dt>
              <dd className="text-doux">{n.usage}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
