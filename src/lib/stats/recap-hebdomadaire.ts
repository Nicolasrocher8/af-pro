import { TZDate } from "@date-fns/tz";
import { dureeParEpreuve } from "./temps-pilotest";

export type TentativeHebdomadaire = { epreuve: string; stanine: number; faite_le: string };
export type ImportHebdomadaire = { created_at: string };

function dateParis(instant: Date) {
  const parties = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Paris",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(instant).map((part) => [part.type, part.value]),
  );
  return `${parties.year}-${parties.month}-${parties.day}`;
}

function ajouterJours(date: string, jours: number) {
  const resultat = new Date(`${date}T12:00:00Z`);
  resultat.setUTCDate(resultat.getUTCDate() + jours);
  return resultat.toISOString().slice(0, 10);
}

function minuitParis(date: string) {
  const [annee, mois, jour] = date.split("-").map(Number);
  return new TZDate(annee, mois - 1, jour, 0, 0, "Europe/Paris").toISOString();
}

function finDimancheParis(lundi: string) {
  const dimanche = ajouterJours(lundi, 6);
  const [annee, mois, jour] = dimanche.split("-").map(Number);
  return new TZDate(annee, mois - 1, jour, 18, 0, "Europe/Paris").toISOString();
}

export function lundiDeSemaineParis(instant: Date) {
  const date = dateParis(instant);
  const lundi = new Date(`${date}T12:00:00Z`);
  lundi.setUTCDate(lundi.getUTCDate() - ((lundi.getUTCDay() + 6) % 7));
  return lundi.toISOString().slice(0, 10);
}

export function estLundiISO(date: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    !Number.isNaN(new Date(`${date}T12:00:00Z`).getTime()) &&
    new Date(`${date}T12:00:00Z`).toISOString().slice(0, 10) === date &&
    new Date(`${date}T12:00:00Z`).getUTCDay() === 1;
}

export function bornesRecapHebdomadaire(lundi: string) {
  if (!estLundiISO(lundi)) return null;
  const lundiPrecedent = ajouterJours(lundi, -7);
  return {
    debutPrecedent: minuitParis(lundiPrecedent),
    finPrecedent: finDimancheParis(lundiPrecedent),
    debut: minuitParis(lundi),
    fin: finDimancheParis(lundi),
  };
}

export function formaterTempsHebdomadaire(secondes: number) {
  const minutes = Math.round(secondes / 60);
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, "0")} min`;
}

export function construireRecapHebdomadaire(
  lundi: string,
  tentatives: TentativeHebdomadaire[],
  imports: ImportHebdomadaire[],
) {
  const bornes = bornesRecapHebdomadaire(lundi);
  if (!bornes) return null;

  const actuelles = tentatives.filter((t) => t.faite_le >= bornes.debut && t.faite_le < bornes.fin);
  const precedentes = tentatives.filter((t) => t.faite_le >= bornes.debutPrecedent && t.faite_le < bornes.finPrecedent);
  const mesures = new Map<string, { actuelles: number[]; precedentes: number[] }>();
  for (const t of actuelles) {
    const mesure = mesures.get(t.epreuve) ?? { actuelles: [], precedentes: [] };
    mesure.actuelles.push(t.stanine);
    mesures.set(t.epreuve, mesure);
  }
  for (const t of precedentes) {
    const mesure = mesures.get(t.epreuve) ?? { actuelles: [], precedentes: [] };
    mesure.precedentes.push(t.stanine);
    mesures.set(t.epreuve, mesure);
  }

  const enHausse = [...mesures.entries()]
    .map(([epreuve, mesure]) => {
      if (!mesure.actuelles.length || !mesure.precedentes.length) return null;
      const moyenneActuelle = mesure.actuelles.reduce((a, b) => a + b, 0) / mesure.actuelles.length;
      const moyennePrecedente = mesure.precedentes.reduce((a, b) => a + b, 0) / mesure.precedentes.length;
      const progression = moyenneActuelle - moyennePrecedente;
      return progression >= 0.5 ? { epreuve, progression } : null;
    })
    .filter((e): e is { epreuve: string; progression: number } => e !== null)
    .sort((a, b) => b.progression - a.progression);

  const secondes = Math.round(actuelles.reduce((total, t) => total + dureeParEpreuve(t.epreuve) * 1.3, 0));
  return {
    lundi,
    fin: bornes.fin,
    tentatives: actuelles.length,
    secondes,
    importRecent: imports.some((i) => i.created_at >= bornes.debut && i.created_at < bornes.fin),
    epreuvesEnHausse: enHausse,
  };
}
