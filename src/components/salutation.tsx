"use client";

import { useEffect, useState } from "react";

// Joué une seule fois par ouverture de l'appli : revenir sur le carnet ensuite l'affiche directement.
let dejaEcrit = false;

// Rythme d'une frappe humaine : un peu irrégulier, une pause après l'espace.
const delai = (texte: string, i: number) => (i === 0 ? 350 : texte[i - 1] === " " ? 160 : 70 + ((i * 37) % 4) * 18);

/** « Bonjour Nicolas » qui s'écrit lettre par lettre à l'ouverture de l'appli. */
export function Salutation({ texte }: { texte: string }) {
  const [n, setN] = useState(() => (dejaEcrit ? texte.length : 0));

  useEffect(() => {
    if (n >= texte.length) {
      dejaEcrit = true;
      return;
    }
    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const minuterie = setTimeout(() => setN(reduit ? texte.length : n + 1), reduit ? 0 : delai(texte, n));
    return () => clearTimeout(minuterie);
  }, [n, texte]);

  const fini = n >= texte.length;
  return (
    <h1 className="grid font-serif text-3xl font-medium sm:text-4xl" aria-label={texte}>
      {/* Le texte complet, invisible, réserve la place : rien ne bouge pendant l'écriture. */}
      <span aria-hidden className="invisible col-start-1 row-start-1">
        {texte}
      </span>
      <span aria-hidden className="col-start-1 row-start-1">
        {texte.slice(0, n)}
        {fini ? null : <span className="curseur-ecriture ml-0.5 inline-block h-[0.9em] w-[2px] translate-y-[0.1em] bg-encre" />}
      </span>
    </h1>
  );
}
