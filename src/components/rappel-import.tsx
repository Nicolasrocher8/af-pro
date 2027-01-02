"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const EVENEMENT_IMPORT = "mycadet:import-enregistre";

export function signalerImportEnregistre() {
  window.dispatchEvent(new Event(EVENEMENT_IMPORT));
}

export function RappelImport({ jamais, ancien, utilisateurId }: { jamais: boolean; ancien: boolean; utilisateurId: string }) {
  const [aJour, setAJour] = useState(false);
  const [dialogueOuvert, setDialogueOuvert] = useState(false);
  const titreRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!ancien) return;
    try {
      const cle = `mycadet-rappel-import-vu:${utilisateurId}`;
      if (sessionStorage.getItem(cle) !== "oui") {
        sessionStorage.setItem(cle, "oui");
        setDialogueOuvert(true);
      }
    } catch {
      setDialogueOuvert(true);
    }
  }, [ancien, utilisateurId]);

  useEffect(() => {
    const terminer = () => {
      setAJour(true);
      setDialogueOuvert(false);
    };
    window.addEventListener(EVENEMENT_IMPORT, terminer);
    return () => window.removeEventListener(EVENEMENT_IMPORT, terminer);
  }, []);

  useEffect(() => {
    if (!dialogueOuvert) return;
    const avant = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    titreRef.current?.focus();
    const fermerAvecEchap = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDialogueOuvert(false);
    };
    window.addEventListener("keydown", fermerAvecEchap);
    return () => {
      document.body.style.overflow = avant;
      window.removeEventListener("keydown", fermerAvecEchap);
    };
  }, [dialogueOuvert]);

  if (!ancien || aJour) return null;

  const titre = jamais ? "Ajoute tes premiers résultats" : "Mets tes résultats à jour";
  const texte = jamais
    ? "Tu n’as encore importé aucun résultat Pilotest. Ton premier import permettra à MyCadet de suivre tes progrès et de personnaliser ton programme."
    : "Cela fait plus de deux semaines depuis ton dernier import Pilotest. Ajoute tes résultats récents pour actualiser ton suivi et ton programme.";

  return (
    <>
      <aside className="flex flex-col gap-3 rounded-2xl border border-bleu/20 bg-bleu/5 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-5 sm:px-5" aria-label="Rappel d’import des résultats">
        <div className="flex items-start gap-3">
          <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-jaune text-lg">↻</span>
          <div>
            <h2 className="font-semibold">{titre}</h2>
            <p className="mt-1 max-w-2xl text-sm leading-5 text-doux">{texte}</p>
          </div>
        </div>
        <Link href="/resultats#import-pilotest" onClick={() => setDialogueOuvert(false)} className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-full bg-bleu px-4 text-sm font-bold text-white hover:brightness-95">
          Importer mes résultats
        </Link>
      </aside>

      {dialogueOuvert ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-encre/55 p-4" onClick={(event) => { if (event.target === event.currentTarget) setDialogueOuvert(false); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="titre-rappel-import" aria-describedby="texte-rappel-import" className="relative w-full max-w-md rounded-3xl border border-filet bg-carte p-6 shadow-2xl sm:p-7">
            <button type="button" onClick={() => setDialogueOuvert(false)} aria-label="Fermer le rappel" className="absolute right-4 top-4 grid size-10 place-items-center rounded-full text-doux hover:bg-surligneur hover:text-encre">×</button>
            <span aria-hidden="true" className="grid size-12 place-items-center rounded-2xl bg-jaune text-2xl text-encre">↻</span>
            <p className="mt-5 text-xs font-bold tracking-[.14em] text-ocre uppercase">Ton suivi MyCadet</p>
            <h2 ref={titreRef} tabIndex={-1} id="titre-rappel-import" className="mt-1 pr-8 font-serif text-2xl font-bold">{titre}</h2>
            <p id="texte-rappel-import" className="mt-3 text-sm leading-6 text-doux">{texte}</p>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <Link href="/resultats#import-pilotest" onClick={() => setDialogueOuvert(false)} className="inline-flex min-h-11 items-center justify-center rounded-full bg-bleu px-5 text-sm font-bold text-white hover:brightness-95">
                Importer maintenant
              </Link>
              <button type="button" onClick={() => setDialogueOuvert(false)} className="min-h-11 rounded-full border border-filet px-5 text-sm font-semibold hover:bg-surligneur">Plus tard</button>
            </div>
          </section>
        </div>
      ) : null}
    </>
  );
}
