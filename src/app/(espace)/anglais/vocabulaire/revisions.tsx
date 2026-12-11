"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Bouton, Message } from "@/components/ui";
import type { Carte } from "@/lib/anglais/vocabulaire";
import { reviser } from "../actions";
import { BoutonEcouter } from "../voix";

export function Revisions({ cartes }: { cartes: Carte[] }) {
  const router = useRouter();
  const [rang, setRang] = useState(0);
  const [retournee, setRetournee] = useState(false);
  const [sues, setSues] = useState(0);
  const [erreur, setErreur] = useState(false);
  const [enCours, demarrer] = useTransition();

  if (cartes.length === 0) return <p className="text-sm text-doux">Rien à revoir aujourd&apos;hui. Reviens demain.</p>;
  if (rang >= cartes.length) {
    return (
      <div className="flex flex-col gap-3 rounded-lg border border-filet bg-carte p-5">
        <p className="font-serif text-2xl">Séance terminée</p>
        <p className="text-sm text-doux">
          {sues} mot{sues > 1 ? "s" : ""} su{sues > 1 ? "s" : ""} sur {cartes.length}. Les autres reviendront demain.
        </p>
        <Bouton type="button" variante="contour" className="self-start" onClick={() => router.refresh()}>
          Continuer avec de nouveaux mots
        </Bouton>
      </div>
    );
  }

  const c = cartes[rang];
  const repondre = (su: boolean) =>
    demarrer(async () => {
      const ok = await reviser(c.id, su);
      setErreur(!ok);
      if (!ok) return;
      if (su) setSues((n) => n + 1);
      setRetournee(false);
      setRang((r) => r + 1);
    });

  return (
    <div className="flex flex-col gap-4">
      <p className="font-mono text-xs text-doux">
        {rang + 1} sur {cartes.length} · {c.theme}
      </p>
      <div className="flex flex-col gap-3 rounded-lg border border-filet bg-carte p-5">
        <p className="font-serif text-3xl">{c.en}</p>
        <BoutonEcouter texte={c.en} />
        {retournee ? (
          <>
            <p className="text-lg">{c.fr}</p>
            <p className="text-sm italic text-doux">{c.exemple}</p>
            <BoutonEcouter texte={c.exemple} libelle="Écouter l'exemple" />
          </>
        ) : null}
      </div>
      {retournee ? (
        <div className="grid grid-cols-2 gap-3">
          <Bouton type="button" variante="contour" disabled={enCours} onClick={() => repondre(false)}>
            À revoir
          </Bouton>
          <Bouton type="button" disabled={enCours} onClick={() => repondre(true)}>
            Je savais
          </Bouton>
        </div>
      ) : (
        <Bouton type="button" onClick={() => setRetournee(true)}>
          Voir la traduction
        </Bouton>
      )}
      {erreur ? <Message type="erreur">Réponse non enregistrée. Réessaie.</Message> : null}
    </div>
  );
}
