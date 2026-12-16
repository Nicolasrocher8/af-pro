"use client";

import { useEffect, useOptimistic, useRef, useState, useTransition, type PointerEvent as ReactPointerEvent } from "react";
import type { Seance } from "@/lib/programme/programme";
import { lienPilotest } from "@/lib/programme/liens-pilotest";
import { cocherSeance, deplacerSeance } from "./actions";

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
      "Séance proposée par MyCadet.",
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
    "PRODID:-//MyCadet//Programme Pilotest//FR",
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

type JourCalendrier = { date: string; dateObj: Date };

function CarteSeance({
  seance,
  semaine,
  jours,
  aujourdhui,
  compacte = false,
  glissee = false,
  onPointerDown,
  onDeplacer,
}: {
  seance: Seance;
  semaine: string;
  jours: JourCalendrier[];
  aujourdhui: string;
  compacte?: boolean;
  glissee?: boolean;
  onPointerDown: (numero: number, event: ReactPointerEvent<HTMLElement>) => void;
  onDeplacer: (numero: number, jour: string) => void;
}) {
  const [, demarrer] = useTransition();
  const [affichee, basculer] = useOptimistic(seance.faite, (_etat, valeur: boolean) => valeur);
  return (
    <article
      onPointerDown={(event) => onPointerDown(seance.numero, event)}
      className={`flex flex-col gap-2 rounded-md border-l-4 p-3 transition duration-200 ${glissee ? "scale-[.97] rotate-1 opacity-55 shadow-lg ring-2 ring-cyan" : ""} ${affichee ? "border-l-vert border-y border-r border-filet bg-fond/70" : "border-l-bleu border-y border-r border-bleu/20 bg-bleu/10"}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-encre">Séance {seance.numero}</p>
          <p className="text-xs text-doux">{seance.minutes} min</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {!affichee ? <button type="button" data-poignee-glisser aria-label={`Maintiens puis glisse la séance ${seance.numero}`} title="Maintiens puis glisse pour changer de jour" className="grid size-8 touch-none place-items-center rounded-full text-lg leading-none text-doux hover:bg-white/70">⠿</button> : null}
          <label className="flex min-h-8 cursor-pointer items-center gap-1.5 text-xs text-doux">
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
      </div>
      {seance.epreuves.length ? (
        <ul className={`flex flex-col gap-1 ${compacte ? "" : "border-t border-filet/70 pt-2"}`}>
          {seance.epreuves.map((epreuve) => {
            const lien = lienPilotest(epreuve.nom);
            return (
              <li key={epreuve.nom} className="flex flex-col gap-0.5">
                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5">
                  <span className={`text-xs leading-5 ${affichee ? "text-doux" : "font-medium text-encre"}`}>{epreuve.nom}</span>
                  <a
                    href={lien.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-no-drag
                    className="min-h-8 rounded-full px-2 py-1 text-[10px] font-semibold text-bleu hover:bg-bleu/5 hover:underline"
                  >
                    {lien.action === "Ouvrir l’exercice" ? "Ouvrir ↗" : `${lien.action} ↗`}
                  </a>
                </div>
                {!compacte ? <span className="text-[11px] leading-4 text-doux">{epreuve.pourquoi}</span> : null}
              </li>
            );
          })}
        </ul>
      ) : <p className="text-xs text-doux">Choisis librement tes épreuves.</p>}
      {!affichee ? (
        <details>
          <summary className="cursor-pointer list-none text-[11px] font-semibold text-bleu hover:underline" data-no-drag>↔ Déplacer</summary>
          <div className="grid grid-cols-2 gap-1 pt-2">
            {jours.filter(({ date }) => date >= aujourdhui && date !== seance.jour).map(({ date, dateObj }) => (
              <button key={date} type="button" data-no-drag aria-label={`Déplacer la séance ${seance.numero} à ${jourLong.format(dateObj)}`} onClick={() => onDeplacer(seance.numero, date)} className="min-h-8 rounded-full bg-white/80 px-2 text-[10px] font-semibold text-encre hover:bg-cyan/60">
                {jourCourt.format(dateObj).replace(".", "")} {dateCourte.format(dateObj)}
              </button>
            ))}
          </div>
        </details>
      ) : null}
    </article>
  );
}

export function Seances({ semaine, seances, aujourdhui }: { semaine: string; seances: Seance[]; aujourdhui: string }) {
  const [numeroGlisse, setNumeroGlisse] = useState<number | null>(null);
  const [jourCible, setJourCible] = useState<string | null>(null);
  const [positionGlisse, setPositionGlisse] = useState({ x: 0, y: 0 });
  const [joursOptimistes, setJoursOptimistes] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [, transition] = useTransition();
  const geste = useRef<{ numero: number; pointerId: number; x: number; y: number; origine: string | null; actif: boolean; cible: string | null; temporisateur: ReturnType<typeof setTimeout> } | null>(null);
  const donneesRef = useRef({ semaine, aujourdhui, seances, deplacer: (_numero: number, _jour: string) => {} });
  const cleSeance = (numero: number) => `${semaine}:${numero}`;
  const seancesAffichees = seances.map((seance) => ({ ...seance, jour: joursOptimistes[cleSeance(seance.numero)] ?? seance.jour }));

  const deplacer = (numero: number, jour: string) => {
    const seance = donneesRef.current.seances.find((element) => element.numero === numero);
    if (!seance || seance.faite || jour === seance.jour) return;
    const cle = `${donneesRef.current.semaine}:${numero}`;
    setJoursOptimistes((joursActuels) => ({ ...joursActuels, [cle]: jour }));
    setMessage("");
    transition(async () => {
      let enregistre = false;
      try {
        enregistre = await deplacerSeance(donneesRef.current.semaine, numero, jour);
      } catch {
        enregistre = false;
      }
      if (!enregistre) {
        setJoursOptimistes((joursActuels) => {
          const suivants = { ...joursActuels };
          delete suivants[cle];
          return suivants;
        });
        setMessage("Le nouveau jour n’a pas pu être enregistré. Réessaie.");
        return;
      }
      setMessage(`Séance ${numero} déplacée au ${jourLong.format(new Date(`${jour}T12:00:00Z`))}.`);
    });
  };
  donneesRef.current = { semaine, aujourdhui, seances, deplacer };

  useEffect(() => {
    setJoursOptimistes((actuels) => {
      let suivants = actuels;
      for (const [cle, valeur] of Object.entries(actuels)) {
        const [semaineCle, numeroCle] = cle.split(":");
        if (semaineCle !== semaine) {
          if (suivants === actuels) suivants = { ...actuels };
          delete suivants[cle];
          continue;
        }
        const seance = seances.find((element) => element.numero === Number(numeroCle));
        if (seance?.jour === valeur) {
          if (suivants === actuels) suivants = { ...actuels };
          delete suivants[cle];
        }
      }
      return suivants;
    });
  }, [seances, semaine]);

  useEffect(() => {
    const pointerMove = (event: PointerEvent) => {
      const courant = geste.current;
      if (!courant || courant.pointerId !== event.pointerId) return;
      if (!courant.actif) {
        if (Math.hypot(event.clientX - courant.x, event.clientY - courant.y) > 10) {
          clearTimeout(courant.temporisateur);
          geste.current = null;
        }
        return;
      }
      event.preventDefault();
      setPositionGlisse({ x: event.clientX, y: event.clientY });
      const zone = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>("[data-date-cible]");
      const date = zone?.dataset.dateCible ?? null;
      courant.cible = date && date >= donneesRef.current.aujourdhui && date !== courant.origine ? date : null;
      setJourCible(courant.cible);
    };
    const terminer = (event: PointerEvent) => {
      const courant = geste.current;
      if (!courant || courant.pointerId !== event.pointerId) return;
      clearTimeout(courant.temporisateur);
      geste.current = null;
      setNumeroGlisse(null);
      setJourCible(null);
      if (!courant.actif) return;
      if (courant.cible) donneesRef.current.deplacer(courant.numero, courant.cible);
      else setMessage("Dépose la séance sur un autre jour de la semaine.");
    };
    const annuler = () => {
      if (geste.current) clearTimeout(geste.current.temporisateur);
      geste.current = null;
      setNumeroGlisse(null);
      setJourCible(null);
    };
    window.addEventListener("pointermove", pointerMove, { passive: false });
    window.addEventListener("pointerup", terminer);
    window.addEventListener("pointercancel", annuler);
    return () => {
      window.removeEventListener("pointermove", pointerMove);
      window.removeEventListener("pointerup", terminer);
      window.removeEventListener("pointercancel", annuler);
      if (geste.current) clearTimeout(geste.current.temporisateur);
    };
  }, []);

  const commencerGlisser = (numero: number, event: ReactPointerEvent<HTMLElement>) => {
    if (event.button !== 0 || geste.current) return;
    const cible = event.target as HTMLElement;
    const poignee = cible.closest("[data-poignee-glisser]");
    if (event.pointerType === "touch" && !poignee) return;
    if (cible.closest("input, label, summary, select, a, button") && !poignee) return;
    const seance = seancesAffichees.find((element) => element.numero === numero);
    if (!seance || seance.faite) return;
    const courant = {
      numero,
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      origine: seance.jour,
      actif: false,
      cible: null as string | null,
      temporisateur: setTimeout(() => {
        if (geste.current !== courant) return;
        courant.actif = true;
        setPositionGlisse({ x: courant.x, y: courant.y });
        setNumeroGlisse(numero);
        setMessage(`Séance ${numero} sélectionnée : glisse-la sur un autre jour.`);
      }, 320),
    };
    geste.current = courant;
  };

  const jours: JourCalendrier[] = Array.from({ length: 7 }, (_, index) => {
    const date = dateSemaine(semaine, index);
    return { date, dateObj: new Date(`${date}T12:00:00Z`) };
  });
  const aPlacer = seancesAffichees.filter((seance) => seance.jour === null);
  const aVenir = seancesAffichees.some((seance) => !seance.faite && seance.jour !== null);
  const seancesParJour = (date: string) => seancesAffichees.filter((seance) => seance.jour === date);

  return (
    <div className="flex flex-col gap-4">
      <p className="sr-only" aria-live="polite">{message}</p>
      {numeroGlisse !== null ? <div aria-hidden="true" className="pointer-events-none fixed z-50 rounded-full border border-white/80 bg-cyan/90 px-4 py-2 text-sm font-semibold text-encre shadow-xl" style={{ left: positionGlisse.x, top: positionGlisse.y, transform: "translate(-50%, -50%)" }}>Séance {numeroGlisse} ↗</div> : null}
      <section className="overflow-hidden rounded-xl border border-filet bg-carte" aria-label="Calendrier des séances de la semaine">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-filet px-4 py-3">
          <h2 className="font-serif text-lg font-medium capitalize">
            {moisAnnee.format(jours[0].dateObj)}
            {jours[0].dateObj.getUTCMonth() !== jours[6].dateObj.getUTCMonth() ? ` – ${moisAnnee.format(jours[6].dateObj)}` : ""}
          </h2>
          <p className="text-xs text-doux">Maintiens ⠿ puis glisse · ou ouvre « Déplacer »</p>
        </header>
        <div className="overflow-x-auto">
          <div className="grid min-w-[49rem] grid-cols-7 divide-x divide-filet">
            {jours.map(({ date, dateObj }, index) => {
              const estAujourdhui = date === aujourdhui;
              const jourLabel = jourLong.format(dateObj);
              return (
                <section key={date} data-date-cible={date} aria-label={jourLabel} className={`min-h-44 transition-colors duration-200 ${index >= 5 ? "bg-fond/40" : ""} ${jourCible === date ? "bg-cyan/20 ring-2 ring-inset ring-bleu/40" : ""}`}>
                  <header className={`flex min-h-[4.25rem] flex-col items-center justify-center gap-1 border-b border-filet px-1 py-2 ${estAujourdhui ? "bg-bleu/5" : ""}`}>
                    <span className="text-[11px] font-medium text-doux capitalize">{jourCourt.format(dateObj).replace(".", "")}</span>
                    <span className={`flex size-7 items-center justify-center rounded-full text-sm tabular-nums ${estAujourdhui ? "bg-erreur font-semibold text-white" : "text-encre"}`}>{dateCourte.format(dateObj)}</span>
                    {jourCible === date ? <span className="text-[9px] font-semibold text-bleu">Déposer ici</span> : null}
                  </header>
                  <div className="flex min-h-36 flex-col gap-2 p-2">
                    {seancesParJour(date).map((seance) => <CarteSeance key={seance.numero} seance={seance} semaine={semaine} jours={jours} aujourdhui={aujourdhui} compacte glissee={numeroGlisse === seance.numero} onPointerDown={commencerGlisser} onDeplacer={deplacer} />)}
                    {!seancesParJour(date).length && date >= aujourdhui ? (
                      <p className="py-3 text-center text-[11px] text-doux">{aPlacer.length ? "Aucune séance placée" : "Repos proposé"}</p>
                    ) : null}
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
          <div className="grid gap-3 sm:grid-cols-2">{aPlacer.map((seance) => <CarteSeance key={seance.numero} seance={seance} semaine={semaine} jours={jours} aujourdhui={aujourdhui} glissee={numeroGlisse === seance.numero} onPointerDown={commencerGlisser} onDeplacer={deplacer} />)}</div>
        </section>
      ) : null}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <button
          type="button"
          disabled={!aVenir}
          onClick={() => ajouterAuCalendrier(semaine, seancesAffichees)}
          className="min-h-11 self-start rounded-full bg-bleu px-5 text-sm font-semibold text-white hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Ajouter à mon calendrier iCloud
        </button>
        <p className="max-w-prose text-xs leading-5 text-doux">
          {message || "Les séances seront exportées sans horaire en fichier calendrier. Ouvre-le dans Apple Calendar pour les ajouter à iCloud ; réexporte-le si ton programme change."}
        </p>
      </div>
    </div>
  );
}
