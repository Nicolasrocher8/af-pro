/**
 * Programme de la semaine (étape 3e). Règles du cahier des charges : séances de 10 à 50 minutes, rien de verrouillé,
 * aucun calendrier rigide, une séance sautée est reproposée plus tard sans reproche ; l'entraînement se fait sur Pilotest.
 * Le programme est recalculé à chaque affichage à partir des statistiques : il s'adapte après chaque import.
 */
import type { StatsEpreuve } from "../stats/calculs";
import { estAncienTestAnglaisCadets } from "./liens-pilotest";

/** Épreuve du référentiel jamais tentée, rattachée à une aptitude pas encore travaillée. */
export type ADecouvrir = { epreuve: string; aptitudeId: string; aptitude: string };
export type EpreuveProgramme = Pick<StatsEpreuve, "epreuve" | "aptitudeId" | "tentatives" | "mediane5" | "tendance">;

export type Reglages = { seancesParSemaine: number; minutesParSeance: number };
export const DUREES_SEANCE = [10, 15, 20, 25, 30, 35, 40, 45, 50] as const;

export type Seance = {
  numero: number;
  minutes: number;
  epreuves: { nom: string; pourquoi: string }[];
  faite: boolean;
  /** Jour proposé (YYYY-MM-DD), ou null si la semaine est trop avancée pour tout caser : séance facultative. */
  jour: string | null;
};

export type Programme = { semaine: string; seances: Seance[] };

/** Jour (YYYY-MM-DD, heure de Paris) d'un instant. */
export function jourParis(d: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}

const ajouterJours = (jour: string, n: number) => {
  const d = new Date(`${jour}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

/** Lundi de la semaine (heure de Paris). */
export function lundiDe(jour: string) {
  const d = new Date(`${jour}T12:00:00Z`);
  return ajouterJours(jour, -((d.getUTCDay() + 6) % 7));
}

/** Répartit n éléments le plus régulièrement possible sur `jours` (n ≤ jours.length). */
function etaler(n: number, jours: string[]) {
  if (n === 0) return [];
  if (n === 1) return [jours[0]];
  return Array.from({ length: n }, (_, i) => jours[Math.round((i * (jours.length - 1)) / (n - 1))]);
}

/** Besoin d'entraînement d'une épreuve : plus il est grand, plus elle revient souvent. */
function besoin(e: EpreuveProgramme): { score: number; pourquoi: string } {
  if (e.mediane5 === null) {
    return { score: 5, pourquoi: `${e.tentatives} tentative${e.tentatives > 1 ? "s" : ""} : encore trop peu pour mesurer ton niveau` };
  }
  if (e.tendance === "baisse") return { score: 11 - e.mediane5, pourquoi: `en baisse, médiane ${e.mediane5}` };
  if (e.mediane5 <= 4) return { score: 9 - e.mediane5, pourquoi: `Objectif classe ${e.mediane5}` };
  return { score: 9 - e.mediane5, pourquoi: `médiane ${e.mediane5}, à entretenir` };
}

export function construireProgramme(
  epreuves: EpreuveProgramme[],
  aDecouvrir: ADecouvrir[],
  reglages: Reglages,
  faites: Set<number>,
  aujourdhui: string,
  joursPersonnalises: Map<number, string> = new Map(),
  /** Une séance a déjà été faite aujourd'hui : les suivantes sont proposées à partir de demain. */
  faiteAujourdhui = false,
): Programme {
  const semaine = lundiDe(aujourdhui);
  const n = Math.min(7, Math.max(1, reglages.seancesParSemaine));
  const minutes = Math.min(50, Math.max(10, reglages.minutesParSeance));
  const parSeance = minutes <= 15 ? 2 : 3;

  // Les épreuves les plus utiles d'abord ; une seule par aptitude dans le haut de la liste, pour varier.
  type Candidat = { nom: string; aptitudeId: string | null; tentatives: number; score: number; pourquoi: string };
  const nouvelles = new Map<string, ADecouvrir>();
  for (const d of aDecouvrir) if (!nouvelles.has(d.aptitudeId)) nouvelles.set(d.aptitudeId, d); // une épreuve par aptitude
  const triees: Candidat[] = [
    ...epreuves.filter((e) => !estAncienTestAnglaisCadets(e.epreuve)).map((e) => ({ nom: e.epreuve, aptitudeId: e.aptitudeId, tentatives: e.tentatives, ...besoin(e) })),
    ...[...nouvelles.values()].filter((d) => !estAncienTestAnglaisCadets(d.epreuve)).map((d) => ({
      nom: d.epreuve,
      aptitudeId: d.aptitudeId,
      tentatives: 0,
      score: 6,
      pourquoi: `${d.aptitude} : aptitude pas encore travaillée`,
    })),
  ].sort((a, b) => b.score - a.score || b.tentatives - a.tentatives || a.nom.localeCompare(b.nom));
  const vuesAptitudes = new Set<string>();
  const tete: Candidat[] = [];
  const reste: Candidat[] = [];
  for (const x of triees) {
    const a = x.aptitudeId ?? `seule:${x.nom}`;
    (vuesAptitudes.has(a) ? reste : tete).push(x);
    vuesAptitudes.add(a);
  }
  const ordre = [...tete, ...reste];
  // Chaque séance commence par l'un des deux plus grands besoins (en alternance : ils reviennent plus souvent),
  // puis fait tourner les autres épreuves, pour que deux séances ne se ressemblent pas.
  const tetes = ordre.slice(0, 2);
  const autres = ordre.length > 2 ? ordre.slice(2) : ordre;
  const seances: Seance[] = [];
  let k = 0;
  for (let i = 1; i <= n; i++) {
    const choix: Seance["epreuves"] = [];
    if (tetes.length) {
      const t = tetes[(i - 1) % tetes.length];
      choix.push({ nom: t.nom, pourquoi: t.pourquoi });
    }
    for (let essais = 0; choix.length < Math.min(parSeance, ordre.length) && essais < autres.length * 2; essais++) {
      const x = autres[k++ % autres.length];
      if (!choix.some((c) => c.nom === x.nom)) choix.push({ nom: x.nom, pourquoi: x.pourquoi });
    }
    seances.push({ numero: i, minutes, epreuves: choix, faite: faites.has(i), jour: null });
  }

  // Jours proposés : les séances faites gardent leur place théorique ; les autres sont étalées
  // à partir d'aujourd'hui. S'il reste plus de séances que de jours, les dernières deviennent facultatives.
  const semaineEntiere = Array.from({ length: 7 }, (_, i) => ajouterJours(semaine, i));
  const theoriques = etaler(n, semaineEntiere);
  const restants = semaineEntiere.filter((j) => (faiteAujourdhui ? j > aujourdhui : j >= aujourdhui));
  const aFaire = seances.filter((s) => !s.faite);
  const places = etaler(Math.min(aFaire.length, restants.length), restants);
  aFaire.forEach((s, i) => {
    // Un jour choisi mais déjà passé ne compte plus : la séance est reproposée dans les jours restants.
    const choisi = joursPersonnalises.get(s.numero);
    s.jour = choisi && choisi >= aujourdhui ? choisi : places[i] ?? null;
  });
  seances.filter((s) => s.faite).forEach((s) => (s.jour = joursPersonnalises.get(s.numero) ?? theoriques[s.numero - 1]));
  return { semaine, seances };
}
