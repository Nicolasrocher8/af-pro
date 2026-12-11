"use client";

import { useActionState } from "react";
import { Bouton, Champ, Message } from "@/components/ui";
import { offrirPremium, type EtatOffre } from "./actions";

export function FormulaireOffre({ dansUnMois }: { dansUnMois: string }) {
  const [etat, envoyer, enCours] = useActionState<EtatOffre, FormData>(offrirPremium, {});
  return (
    <form action={envoyer} className="flex flex-col gap-4">
      <Champ id="email" name="email" type="email" label="Adresse e-mail du compte" required autoComplete="off" />
      <Champ id="jusqu_au" name="jusqu_au" type="date" label="Premium offert jusqu'au" defaultValue={dansUnMois} />
      <div className="flex flex-wrap gap-3">
        <Bouton type="submit" name="action" value="offrir" disabled={enCours}>
          Offrir Premium
        </Bouton>
        <Bouton type="submit" name="action" value="retirer" variante="contour" disabled={enCours}>
          Retirer le Premium offert
        </Bouton>
      </div>
      {etat.erreur ? <Message type="erreur">{etat.erreur}</Message> : null}
      {etat.message ? <Message>{etat.message}</Message> : null}
    </form>
  );
}
