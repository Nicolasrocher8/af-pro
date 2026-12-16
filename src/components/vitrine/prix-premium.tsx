"use client";

import { useState } from "react";

/** Prix Premium avec un choix mensuel / annuel. Les montants arrivent déjà formatés depuis le serveur. */
export function PrixPremium({ mensuel, annuel }: { mensuel: string; annuel: string }) {
  const [periode, setPeriode] = useState<"mois" | "an">("mois");
  return (
    <span className="flex flex-col items-end gap-2">
      <span role="radiogroup" aria-label="Période de paiement" className="flex rounded-full border border-filet bg-papier p-0.5 text-xs font-semibold">
        {(["mois", "an"] as const).map((p) => (
          <button
            key={p}
            type="button"
            role="radio"
            aria-checked={periode === p}
            onClick={() => setPeriode(p)}
            className={`rounded-full px-3 py-1 transition-colors ${periode === p ? "bg-encre text-sur-encre" : "text-doux"}`}
          >
            {p === "mois" ? "Mensuel" : "Annuel"}
          </button>
        ))}
      </span>
      <span key={periode} className="visite-texte flex items-baseline gap-1">
        <span className="font-serif text-3xl">{periode === "mois" ? mensuel : annuel}</span>
        <span className="text-xs text-doux">/ {periode}</span>
      </span>
    </span>
  );
}
