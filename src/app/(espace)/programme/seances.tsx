"use client";

import { useOptimistic, useTransition } from "react";
import type { Seance } from "@/lib/programme/programme";
import { cocherSeance } from "./actions";

const jourLong = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const jourCourt = new Intl.DateTimeFormat("fr-FR", { weekday: "short", timeZone: "UTC" });
const dateCourte = new Intl.DateTimeFormat("fr-FR", { day: "numeric", timeZone: "UTC" });
const moisAnnee = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" });

function dateSemaine(semaine: string, decalage: number) {
  const date = new Date(`${semaine}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + decalage);
  return date.toISOString().slice(0, 10);
}

function echapperIcs(valeur: string) {
  return valeur
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function plierLigneIcs(ligne: string) {
  const lignes: string[] = [];
  let actuelle = "";
  let octets = 0;
  for (const caractere of ligne) {
    const taille = new TextEncoder().encode(caractere).length;
    if (octets + taille > 73 && actuelle) {
      lignes.push(actuelle);
      actuelle = ` ${caractere}`;
      octets = 1 + taille;
    } else {
      actuelle += caractere;
      octets += taille;
    }
  }
  lignes.push(actuelle);
  return lignes.join("\r\n");
}

function ajouterAuCalendrier(semaine: string, seances: Seance[]) {
  const aVenir = seances.filter((s): s is Seance & { jour: string } => !s.faite && s.jour !== null);
  if (!aVenir.length) return;

  const maintenant = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const evenements = aVenir.map((s) => {
    const lendemain = dateSemaine(s.jour, 1).replace(/-/g, "");
    const description = [
      `${s.minutes} minutes d’entraînement sur Pilotest.`,
      ...s.epreuves.map((epreuve) => `${epreuve.nom} — ${epreuve.pourquoi}`),
      "Séance proposée par AF Pro.",
    ].join("\n");
    return [
      "BEGIN:VEVENT",
      `UID:afpro-${semaine}-${s.numero}@afpro.local`,
      `DTSTAMP:${maintenant}`,
      `DTSTART;VALUE=DATE:${s.jour.replace(/-/g, "")}`,
      `DTEND;VALUE=DATE:${lendemain}`,
      `SUMMARY:${echapperIcs(`Séance Pilotest · ${s.minutes} min`)}`,
      `DESCRIPTION:${echapperIcs(description)}`,
      "STATUS:CONFIRMED",
      "TRANSP:OPAQUE",
      "END:VEVENT",
    ].map(plierLigneIcs).join("\r\n");
  });

  const contenu = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//AF Pro//Programme Pilotest//FR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    ...evenements,
    "END:VCALENDAR",
  ].join("\r\n");
  const fichier = new Blob([`\uFEFF${contenu}\r\n`], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(fichier);
  const lien = document.createElement("a");
  lien.href = url;
  lien.download = `af-pro-seances-${semaine}.ics`;
  document.body.append(lien);
  lien.click();
  lien.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function CarteSeance({ seance, semaine, compacte = false }: { seance: Seance; semaine: string; compacte?: boolean }) {
  const [, demarrer] = useTransition();
  const [affichee, basculer] = useOptimistic(seance.faite, (_etat, valeur: boolean) => valeur);
  return (
    <article className={`flex flex-col gap-2 rounded-md border-l-4 p-3 ${affichee ? "border-l-vert border-y border-r border-filet bg-fond/70" : "border-l-bleu border-y border-r border-bleu/20 bg-bleu/10"}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-encre">Séance {seance.numero}</p>
          <p className="text-xs text-doux">{seance.minutes} min</p>
        </div>
        <label className="flex min-h-8 shrink-0 cursor-pointer items-center gap-1.5 text-xs text-doux">
          <input
            type="checkbox"
            aria-label={`Séance ${seance.numero} faite`}
            className="size-4 accent-[var(--vert)]"
            checked={affichee}
            onChange={() => demarrer(async () => {
              basculer(!affichee);
              await cocherSeance(semaine, seance.numero, !affichee);
            })}
          />
          Faite
        </label>
      </div>
      {seance.epreuves.length ? (
        <ul className={`flex flex-col gap-1 ${compacte ? "" : "border-t border-filet/70 pt-2"}`}>
          {seance.epreuves.map((epreuve) => (
            <li key={epreuve.nom} className="flex flex-col">
              <span className={`text-xs leading-5 ${affichee ? "text-doux" : "font-medium text-encre"}`}>{epreuve.nom}</span>
              {!compacte ? <span className="text-[11px] leading-4 text-doux">{epreuve.pourquoi}</span> : null}
            </li>
          ))}
        </ul>
      ) : <p className="text-xs text-doux">Choisis librement tes épreuves.</p>}
    </article>
  );
}

export function Seances({ semaine, seances, aujourdhui }: { semaine: string; seances: Seance[]; aujourdhui: string }) {
  const jours = Array.from({ length: 7 }, (_, index) => {
    const date = dateSemaine(semaine, index);
    const dateObj = new Date(`${date}T12:00:00Z`);
    return { date, dateObj, seances: seances.filter((seance) => seance.jour === date) };
  });
  const aPlacer = seances.filter((seance) => seance.jour === null);
  const aVenir = seances.some((seance) => !seance.faite && seance.jour !== null);

  return (
    <div className="flex flex-col gap-4">
      <section className="overflow-hidden rounded-xl border border-filet bg-carte" aria-label="Calendrier des séances de la semaine">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-filet px-4 py-3">
          <h2 className="font-serif text-lg font-medium capitalize">
            {moisAnnee.format(jours[0].dateObj)}
            {jours[0].dateObj.getUTCMonth() !== jours[6].dateObj.getUTCMonth() ? ` – ${moisAnnee.format(jours[6].dateObj)}` : ""}
          </h2>
          <p className="text-xs text-doux">Vue semaine · sans horaires</p>
        </header>
        <div className="overflow-x-auto">
          <div className="grid min-w-[49rem] grid-cols-7 divide-x divide-filet">
            {jours.map(({ date, dateObj, seances: duJour }, index) => {
              const estAujourdhui = date === aujourdhui;
              const jourLabel = jourLong.format(dateObj);
              return (
                <section key={date} aria-label={jourLabel} className={`min-h-44 ${index >= 5 ? "bg-fond/40" : ""}`}>
                  <header className={`flex min-h-[4.25rem] flex-col items-center justify-center gap-1 border-b border-filet px-1 py-2 ${estAujourdhui ? "bg-bleu/5" : ""}`}>
                    <span className="text-[11px] font-medium text-doux capitalize">{jourCourt.format(dateObj).replace(".", "")}</span>
                    <span className={`flex size-7 items-center justify-center rounded-full text-sm tabular-nums ${estAujourdhui ? "bg-erreur font-semibold text-white" : "text-encre"}`}>{dateCourte.format(dateObj)}</span>
                  </header>
                  <div className="flex min-h-36 flex-col gap-2 p-2">
                    {duJour.map((seance) => <CarteSeance key={seance.numero} seance={seance} semaine={semaine} compacte />)}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      </section>

      {aPlacer.length ? (
        <section className="flex flex-col gap-3 rounded-lg border border-filet bg-carte p-4" aria-labelledby="titre-seances-a-placer">
          <div>
            <h3 id="titre-seances-a-placer" className="font-serif text-lg font-medium">À placer cette semaine</h3>
            <p className="text-sm text-doux">Ces séances n’ont pas de jour proposé. Elles ne seront pas ajoutées au calendrier.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">{aPlacer.map((seance) => <CarteSeance key={seance.numero} seance={seance} semaine={semaine} />)}</div>
        </section>
      ) : null}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <button
          type="button"
          disabled={!aVenir}
          onClick={() => ajouterAuCalendrier(semaine, seances)}
          className="min-h-11 self-start rounded-full bg-bleu px-5 text-sm font-semibold text-white hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Ajouter à mon calendrier iCloud
        </button>
        <p className="max-w-prose text-xs leading-5 text-doux">
          Les séances seront exportées sans horaire en fichier calendrier. Ouvre-le dans Apple Calendar pour les ajouter à iCloud ; réexporte-le si ton programme change.
        </p>
      </div>
    </div>
  );
}
