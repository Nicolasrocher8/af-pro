"use client";

import { useActionState, useState } from "react";
import { Bouton, Message } from "@/components/ui";
import { signaler } from "./actions";

export function Signalement({ contenuId }: { contenuId: string }) {
  const [ouvert, setOuvert] = useState(false);
  const [etat, envoyer, enCours] = useActionState(signaler, {});
  if (etat.info) return <Message>{etat.info}</Message>;
  if (!ouvert) {
    return (
      <button type="button" onClick={() => setOuvert(true)} className="self-start text-sm text-doux underline underline-offset-2">
        Signaler une erreur
      </button>
    );
  }
  return (
    <form action={envoyer} className="flex max-w-prose flex-col gap-3">
      <input type="hidden" name="contenu" value={contenuId} />
      <label htmlFor="message" className="text-sm text-doux">
        Qu&apos;est-ce qui est faux ou dépassé ? Si tu as une source, colle son lien.
      </label>
      <textarea
        id="message"
        name="message"
        required
        minLength={3}
        maxLength={1000}
        rows={4}
        className="rounded border border-filet bg-transparent p-3 text-base outline-none focus:border-vert"
      />
      <div className="flex gap-3">
        <Bouton type="submit" variante="contour" disabled={enCours}>
          Envoyer
        </Bouton>
        <Bouton type="button" variante="contour" className="border-filet" onClick={() => setOuvert(false)}>
          Annuler
        </Bouton>
      </div>
      {etat.erreur ? <Message type="erreur">{etat.erreur}</Message> : null}
    </form>
  );
}
