"use client";

import { useActionState, useRef, useState, useTransition } from "react";
import { Bouton, Message } from "@/components/ui";
import { traiterImport, type EtatImport } from "./actions";

const jour = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });

function Ligne({ nom, valeur, accent }: { nom: string; valeur: number | string; accent?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-filet py-2">
      <dt className="text-sm">{nom}</dt>
      <dd className={`font-mono text-base ${accent ? "font-semibold text-vert" : ""}`}>{valeur}</dd>
    </div>
  );
}

export function ImportPilotest() {
  const [etat, envoyer, enCours] = useActionState<EtatImport, FormData>(traiterImport, { etape: "choix" });
  const [fichier, setFichier] = useState<File | null>(null);
  const [, demarrer] = useTransition();
  const champ = useRef<HTMLInputElement>(null);

  // Le fichier reste en mémoire dans la page entre l'aperçu et la confirmation ; le serveur le relit à chaque étape.
  const lancer = (mode: "apercu" | "importer" | "annuler") => {
    const f = new FormData();
    f.set("mode", mode);
    if (fichier && mode !== "annuler") f.set("fichier", fichier);
    demarrer(() => envoyer(f));
  };
  const recommencer = () => {
    setFichier(null);
    if (champ.current) champ.current.value = "";
    lancer("annuler");
  };

  if (etat.etape === "fait") {
    return (
      <div className="flex flex-col gap-4 rounded-lg border border-filet bg-carte p-5">
        <Message>
          Import enregistré : {etat.nouvelles} nouvelle{etat.nouvelles > 1 ? "s" : ""} tentative{etat.nouvelles > 1 ? "s" : ""} ajoutée
          {etat.nouvelles > 1 ? "s" : ""}, {etat.dejaImportees} déjà importée{etat.dejaImportees > 1 ? "s" : ""}.
          {etat.rejetees ? ` ${etat.rejetees} ligne(s) rejetée(s), détaillée(s) dans l'historique.` : ""}
        </Message>
        <Bouton variante="contour" className="self-start" onClick={recommencer}>
          Importer un autre fichier
        </Bouton>
      </div>
    );
  }

  if (etat.etape === "apercu") {
    const a = etat.apercu;
    return (
      <div className="flex flex-col gap-5 rounded-lg border border-filet bg-carte p-5">
        <div className="flex flex-col gap-1">
          <h3 className="font-serif text-xl font-medium">Avant d&apos;enregistrer</h3>
          <p className="text-sm text-doux">
            {a.fichier}
            {a.premiere && a.derniere ? ` · du ${jour.format(new Date(a.premiere))} au ${jour.format(new Date(a.derniere))}` : ""}
          </p>
        </div>
        <dl>
          <Ligne nom="Lignes lues" valeur={a.lues} />
          <Ligne nom="Nouvelles tentatives" valeur={a.nouvelles} accent />
          <Ligne nom="Déjà importées (ignorées)" valeur={a.dejaImportees} />
          <Ligne nom="Lignes rejetées" valeur={a.rejets.length} />
          <Ligne nom="Épreuves" valeur={a.epreuves} />
        </dl>
        {a.identiquesDansFichier > 0 ? (
          <p className="border-l-2 border-ocre pl-3 text-sm leading-5">
            {a.identiquesDansFichier} ligne(s) identique(s) à une autre dans ce fichier : elles sont conservées, rien n&apos;est
            fusionné ni supprimé automatiquement.
          </p>
        ) : null}
        {a.epreuvesInconnues.length > 0 ? (
          <p className="border-l-2 border-ocre pl-3 text-sm leading-5">
            Épreuve(s) pas encore classée(s) par aptitude, importée(s) quand même : {a.epreuvesInconnues.join(", ")}.
          </p>
        ) : null}
        {a.rejets.length > 0 ? (
          <details className="text-sm">
            <summary className="cursor-pointer font-semibold">Voir les lignes rejetées</summary>
            <ul className="mt-2 flex flex-col gap-1 font-mono text-xs">
              {a.rejets.slice(0, 50).map((r) => (
                <li key={r.ligne}>
                  Ligne {r.ligne} : {r.raison}
                </li>
              ))}
            </ul>
          </details>
        ) : null}
        <div className="flex flex-wrap gap-3">
          <Bouton onClick={() => lancer("importer")} disabled={enCours || a.nouvelles === 0}>
            {a.nouvelles === 0 ? "Rien de nouveau à importer" : `Importer ${a.nouvelles} tentative${a.nouvelles > 1 ? "s" : ""}`}
          </Bouton>
          <Bouton variante="contour" onClick={recommencer} disabled={enCours}>
            Annuler
          </Bouton>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 rounded-lg border border-filet bg-carte p-5">
      <label htmlFor="fichier" className="flex flex-col gap-2">
        <span className="font-serif text-xl font-medium">Importer un export Pilotest</span>
        <span className="text-sm leading-5 text-doux">
          Sur Pilotest : Mon compte › Tous mes résultats › Exporter (CSV). Tu peux importer le même historique plusieurs fois :
          seules les nouvelles tentatives sont ajoutées.
        </span>
      </label>
      <input
        ref={champ}
        id="fichier"
        type="file"
        accept=".csv,text/csv"
        onChange={(e) => setFichier(e.target.files?.[0] ?? null)}
        className="text-sm file:mr-3 file:min-h-11 file:rounded-full file:border file:border-encre file:bg-transparent file:px-4 file:text-sm file:font-semibold file:text-encre"
      />
      {etat.erreur ? <Message type="erreur">{etat.erreur}</Message> : null}
      <Bouton className="self-start" onClick={() => lancer("apercu")} disabled={!fichier || enCours}>
        {enCours ? "Lecture…" : "Vérifier le fichier"}
      </Bouton>
    </div>
  );
}
