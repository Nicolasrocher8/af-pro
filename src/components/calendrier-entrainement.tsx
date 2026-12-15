"use client";

import { useState } from "react";

type JourEntrainement = { date: string; tentatives: number; secondes: number };

const moisFrancais = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" });
const dateComplete = new Intl.DateTimeFormat("fr-FR", { dateStyle: "full", timeZone: "UTC" });
const joursSemaine = ["L", "M", "M", "J", "V", "S", "D"];

function cleMois(annee: number, mois: number) {
  return `${annee}-${String(mois + 1).padStart(2, "0")}`;
}

function dureeLisible(secondes: number) {
  const minutes = Math.round(secondes / 60);
  const heures = Math.floor(minutes / 60);
  const reste = minutes % 60;
  return heures > 0 ? `${heures} h${reste ? ` ${String(reste).padStart(2, "0")}` : ""}` : `${Math.max(1, minutes)} min`;
}

function dureeCourte(secondes: number) {
  const minutes = Math.max(1, Math.round(secondes / 60));
  const heures = Math.floor(minutes / 60);
  const reste = minutes % 60;
  return heures > 0 ? `${heures}h${reste ? String(reste).padStart(2, "0") : ""}` : `${minutes}m`;
}

export function CalendrierEntrainement({ jours, moisCourant }: { jours: JourEntrainement[]; moisCourant: string }) {
  const [moisAffiche, setMoisAffiche] = useState(moisCourant);
  const [dateSelectionnee, setDateSelectionnee] = useState<string | null>(null);
  const [annee, moisNumero] = moisAffiche.split("-").map(Number);
  const moisIndex = moisNumero - 1;
  const premierJour = new Date(Date.UTC(annee, moisIndex, 1, 12));
  const decalage = (premierJour.getUTCDay() + 6) % 7;
  const nombreJours = new Date(Date.UTC(annee, moisIndex + 1, 0)).getUTCDate();
  const nombreCellules = Math.ceil((decalage + nombreJours) / 7) * 7;
  const cellules = Array.from({ length: nombreCellules }, (_, index) => {
    const date = new Date(Date.UTC(annee, moisIndex, index - decalage + 1, 12));
    const cle = date.toISOString().slice(0, 10);
    return { date, cle, dansMois: date.getUTCMonth() === moisIndex };
  });
  const parDate = new Map(jours.map((jour) => [jour.date, jour]));
  const joursDuMois = jours.filter((jour) => jour.date.startsWith(`${moisAffiche}-`));
  const totalMois = joursDuMois.reduce((total, jour) => total + jour.secondes, 0);
  const totalTentatives = joursDuMois.reduce((total, jour) => total + jour.tentatives, 0);
  const selection = dateSelectionnee ? parDate.get(dateSelectionnee) : null;
  const moisMax = moisAffiche >= moisCourant;

  function naviguerMois(delta: number) {
    const nouveau = new Date(Date.UTC(annee, moisIndex + delta, 1, 12));
    const cle = cleMois(nouveau.getUTCFullYear(), nouveau.getUTCMonth());
    setMoisAffiche(cle);
    setDateSelectionnee(null);
  }

  return (
    <section className="flex flex-col gap-4 rounded-lg border border-filet bg-carte p-4 sm:p-5" aria-labelledby="titre-calendrier-entrainement">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="titre-calendrier-entrainement" className="font-serif text-xl font-semibold">Calendrier d’entraînement</h2>
          <p className="mt-1 text-xs text-doux">Repère d’un coup d’œil les jours avec et sans exercices réalisés.</p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => naviguerMois(-1)} aria-label="Mois précédent" className="grid size-9 place-items-center rounded-full border border-filet text-lg hover:bg-surligneur">‹</button>
          <span className="min-w-32 text-center font-semibold capitalize" aria-live="polite">
            {moisFrancais.format(new Date(Date.UTC(annee, moisIndex, 1, 12)))}
          </span>
          <button type="button" onClick={() => naviguerMois(1)} aria-label="Mois suivant" disabled={moisMax} className="grid size-9 place-items-center rounded-full border border-filet text-lg hover:bg-surligneur disabled:cursor-not-allowed disabled:opacity-40">›</button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1" role="group" aria-label={`Calendrier de ${moisFrancais.format(new Date(Date.UTC(annee, moisIndex, 1, 12)))}`}>
        {joursSemaine.map((nom, index) => <span key={`${nom}-${index}`} className="pb-1 text-center text-xs font-semibold text-doux">{nom}</span>)}
        {cellules.map(({ date, cle, dansMois }) => {
          const entrainement = parDate.get(cle);
          const selectionnee = cle === dateSelectionnee;
          const dateFutureHorsMois = cle.slice(0, 7) > moisCourant;
          const styleJour = selectionnee
            ? "border-bleu bg-bleu font-semibold text-white"
            : entrainement
              ? "border-vert/40 bg-vert/10 font-semibold text-encre hover:bg-vert/20"
              : dansMois
                ? "border-filet bg-surligneur/50 text-doux hover:bg-surligneur"
                : "border-transparent text-doux/40 hover:bg-surligneur disabled:hover:bg-transparent";
          return (
            <button
              key={cle}
              type="button"
              disabled={dateFutureHorsMois}
              onClick={() => {
                if (!dansMois) {
                  const nouveauMois = cle.slice(0, 7);
                  setMoisAffiche(nouveauMois);
                }
                setDateSelectionnee(cle);
              }}
              aria-label={`${dateComplete.format(date)}${entrainement ? ` · ${entrainement.tentatives} tentatives · environ ${dureeLisible(entrainement.secondes)}` : " · aucun entraînement importé"}`}
              aria-pressed={selectionnee}
              className={`flex aspect-square flex-col items-center justify-center gap-0.5 rounded-lg border text-sm transition-colors disabled:cursor-not-allowed ${styleJour}`}
            >
              <span>{date.getUTCDate()}</span>
              <span className={`text-[0.55rem] leading-none ${selectionnee ? "text-white/85" : entrainement ? "text-vert" : "text-doux/50"}`} aria-hidden="true">
                {entrainement ? dureeCourte(entrainement.secondes) : "—"}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-doux" aria-label="Légende du calendrier">
        <span className="inline-flex items-center gap-2"><span className="size-3 rounded-sm border border-vert/40 bg-vert/20" aria-hidden="true" />Exercices réalisés</span>
        <span className="inline-flex items-center gap-2"><span className="size-3 rounded-sm border border-filet bg-surligneur" aria-hidden="true" />Aucun exercice réalisé</span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-lg bg-surligneur px-3 py-2.5">
        <p className="text-sm font-semibold">{joursDuMois.length} jour{joursDuMois.length > 1 ? "s" : ""} avec exercices ce mois-ci</p>
        <p className="text-sm tabular-nums">{dureeLisible(totalMois)} estimées · {totalTentatives} tentative{totalTentatives > 1 ? "s" : ""}</p>
      </div>
      <div aria-live="polite" className="min-h-10 text-sm">
        {selection ? (
          <p><span className="font-semibold">{dateComplete.format(new Date(`${dateSelectionnee}T12:00:00Z`))}</span> · {selection.tentatives} tentative{selection.tentatives > 1 ? "s" : ""} · environ <span className="font-semibold">{dureeLisible(selection.secondes)}</span></p>
        ) : dateSelectionnee ? (
          <p>{dateComplete.format(new Date(`${dateSelectionnee}T12:00:00Z`))} · aucune tentative importée ce jour.</p>
        ) : (
          <p className="text-doux">Sélectionne un jour pour afficher le temps estimé de ta séance.</p>
        )}
      </div>
    </section>
  );
}
