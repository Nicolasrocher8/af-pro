/**
 * Statistiques Pilotest à trois niveaux : épreuve, aptitude, global.
 * Règles : les Stanines sont lues telles quelles, jamais recalculées ; aucune tentative n'est écartée ;
 * en dessous de SEUIL_TENTATIVES, une épreuve est « trop peu de données » et n'entre dans aucune moyenne.
 */

export type Tentative = { epreuve: string; scorePct: number; stanine: number; faiteLe: string };
export type Referentiel = { epreuve: string; aptitudeId: string | null }[];
export type Aptitude = { id: string; nom: string };

/** Nombre minimal de tentatives pour qu'une épreuve soit mesurée (cahier des charges, phase 1). */
export const SEUIL_TENTATIVES = 5;
/** Écart de Stanine à partir duquel une évolution est signalée. */
export const SEUIL_ECART = 1;

export type Tendance = "hausse" | "stable" | "baisse" | "insuffisant";

export type StatsEpreuve = {
  epreuve: string;
  aptitudeId: string | null;
  tentatives: number;
  mesuree: boolean;
  premiere: string;
  derniere: string;
  derniereStanine: number;
  meilleureStanine: number;
  /** Médiane des Stanines des 5 dernières tentatives (null si moins de 5). */
  mediane5: number | null;
  /** Médiane des 5 tentatives précédentes, pour la tendance (null si moins de 10). */
  medianePrecedente: number | null;
  tendance: Tendance;
  scoreMoyen5: number | null;
  serie: { faiteLe: string; stanine: number; scorePct: number }[];
};

export type StatsAptitude = {
  id: string;
  nom: string;
  epreuves: string[];
  tentatives: number;
  epreuvesMesurees: number;
  /** Moyenne des médianes des épreuves mesurées (null si aucune). */
  niveau: number | null;
};

export type StatsGlobales = {
  tentatives: number;
  epreuves: number;
  epreuvesMesurees: number;
  premiere: string | null;
  derniere: string | null;
  tentatives30j: number;
  /** Semaines (lundi-dimanche, heure de Paris) avec au moins une tentative, sur les 8 dernières. */
  semainesActives8: number;
};

export function mediane(valeurs: number[]): number | null {
  if (valeurs.length === 0) return null;
  const v = [...valeurs].sort((a, b) => a - b);
  const m = Math.floor(v.length / 2);
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
}

const arrondi1 = (x: number) => Math.round(x * 10) / 10;

export function statsEpreuve(epreuve: string, liste: Tentative[], aptitudeId: string | null = null): StatsEpreuve {
  const t = [...liste].sort((a, b) => a.faiteLe.localeCompare(b.faiteLe));
  const n = t.length;
  const dernieres = t.slice(-SEUIL_TENTATIVES);
  const precedentes = t.slice(-2 * SEUIL_TENTATIVES, -SEUIL_TENTATIVES);
  const mesuree = n >= SEUIL_TENTATIVES;
  const mediane5 = mesuree ? mediane(dernieres.map((x) => x.stanine)) : null;
  const medianePrecedente = n >= 2 * SEUIL_TENTATIVES ? mediane(precedentes.map((x) => x.stanine)) : null;
  let tendance: Tendance = "insuffisant";
  if (mediane5 !== null && medianePrecedente !== null) {
    const ecart = mediane5 - medianePrecedente;
    tendance = ecart >= SEUIL_ECART ? "hausse" : ecart <= -SEUIL_ECART ? "baisse" : "stable";
  }
  return {
    epreuve,
    aptitudeId,
    tentatives: n,
    mesuree,
    premiere: t[0]?.faiteLe ?? "",
    derniere: t.at(-1)?.faiteLe ?? "",
    derniereStanine: t.at(-1)?.stanine ?? 0,
    meilleureStanine: Math.max(0, ...t.map((x) => x.stanine)),
    mediane5,
    medianePrecedente,
    tendance,
    scoreMoyen5: mesuree ? arrondi1(dernieres.reduce((s, x) => s + x.scorePct, 0) / dernieres.length) : null,
    serie: t.map(({ faiteLe, stanine, scorePct }) => ({ faiteLe, stanine, scorePct })),
  };
}

export function statsParEpreuve(tentatives: Tentative[], referentiel: Referentiel): StatsEpreuve[] {
  const aptitude = new Map(referentiel.map((r) => [r.epreuve, r.aptitudeId]));
  const groupes = new Map<string, Tentative[]>();
  for (const t of tentatives) groupes.set(t.epreuve, [...(groupes.get(t.epreuve) ?? []), t]);
  return [...groupes.entries()]
    .map(([nom, liste]) => statsEpreuve(nom, liste, aptitude.get(nom) ?? null))
    .sort((a, b) => b.tentatives - a.tentatives || a.epreuve.localeCompare(b.epreuve, "fr"));
}

export function statsParAptitude(epreuves: StatsEpreuve[], aptitudes: Aptitude[]): StatsAptitude[] {
  const resultat: StatsAptitude[] = aptitudes.map((a) => {
    const liees = epreuves.filter((e) => e.aptitudeId === a.id);
    const medianes = liees.filter((e) => e.mediane5 !== null).map((e) => e.mediane5!);
    return {
      id: a.id,
      nom: a.nom,
      epreuves: liees.map((e) => e.epreuve),
      tentatives: liees.reduce((s, e) => s + e.tentatives, 0),
      epreuvesMesurees: medianes.length,
      niveau: medianes.length ? arrondi1(medianes.reduce((s, x) => s + x, 0) / medianes.length) : null,
    };
  });
  const nonClassees = epreuves.filter((e) => !e.aptitudeId || !aptitudes.some((a) => a.id === e.aptitudeId));
  if (nonClassees.length) {
    resultat.push({
      id: "non-classee",
      nom: "Non classées",
      epreuves: nonClassees.map((e) => e.epreuve),
      tentatives: nonClassees.reduce((s, e) => s + e.tentatives, 0),
      epreuvesMesurees: nonClassees.filter((e) => e.mesuree).length,
      niveau: null,
    });
  }
  return resultat;
}

/** Lundi (heure de Paris) de la semaine d'un instant, au format AAAA-MM-JJ. */
export function semaineDe(iso: string): string {
  const jour = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));
  const d = new Date(`${jour}T12:00:00Z`);
  const decalage = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - decalage);
  return d.toISOString().slice(0, 10);
}

export function statsGlobales(tentatives: Tentative[], epreuves: StatsEpreuve[], maintenant = new Date()): StatsGlobales {
  const dates = tentatives.map((t) => t.faiteLe).sort();
  const il30j = maintenant.getTime() - 30 * 86400000;
  const semaines = new Set<string>();
  const cetteSemaine = semaineDe(maintenant.toISOString());
  const debut8 = new Date(`${cetteSemaine}T12:00:00Z`);
  debut8.setUTCDate(debut8.getUTCDate() - 7 * 7);
  const limite = debut8.toISOString().slice(0, 10);
  for (const t of tentatives) {
    const s = semaineDe(t.faiteLe);
    if (s >= limite && s <= cetteSemaine) semaines.add(s);
  }
  return {
    tentatives: tentatives.length,
    epreuves: epreuves.length,
    epreuvesMesurees: epreuves.filter((e) => e.mesuree).length,
    premiere: dates[0] ?? null,
    derniere: dates.at(-1) ?? null,
    tentatives30j: tentatives.filter((t) => new Date(t.faiteLe).getTime() >= il30j).length,
    semainesActives8: semaines.size,
  };
}
