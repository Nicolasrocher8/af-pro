/**
 * Indice de préparation (méthode du dossier de la phase 1, validée le 11 décembre 2026).
 * C'est une aide à l'entraînement, jamais une probabilité de réussite.
 * Une composante sans donnée est « non mesurée » : elle est exclue et les poids restants sont ramenés à 100 %.
 */
import { valeurAnglais, type NiveauAnglais, type Objectif } from "@/lib/anglais/test";
import type { StatsAptitude, StatsEpreuve, StatsGlobales, Tentative } from "./calculs";

export type Composante = {
  id: "pilotest" | "couverture" | "regularite" | "anglais" | "culture";
  nom: string;
  poids: number;
  /** Valeur de 0 à 100, ou null si non mesurée. */
  valeur: number | null;
  /** Comment la valeur est obtenue, avec les chiffres utilisés. */
  detail: string;
};

export type Indice = {
  /** Indice de 0 à 100 sur les composantes mesurées, ou null si aucune ne l'est. */
  valeur: number | null;
  /** Part du calcul réellement mesurée (somme des poids mesurés, en %). */
  partMesuree: number;
  composantes: Composante[];
};

/** Fenêtre de la couverture et nombre minimal de tentatives par aptitude. */
export const COUVERTURE_JOURS = 60;
export const COUVERTURE_MIN = 3;

/** Culture aéro : taux de réussite aux quiz des 60 derniers jours, à partir de 10 réponses. */
export const CULTURE_JOURS = 60;
export const CULTURE_MIN = 10;

/** Mesures des modules AF Pro (phase 4), déjà filtrées sur leur période. */
export type Modules = {
  culture?: { bonnes: number; total: number } | null;
  /** Dernier test de niveau d'AF Pro et objectif choisi par le candidat. */
  anglais?: { niveau: NiveauAnglais; objectif: Objectif } | null;
};

/** Stanine 1 → 0, Stanine 9 → 100. */
export const stanineEnPourcent = (s: number) => ((s - 1) / 8) * 100;

const arrondi = (x: number) => Math.round(x);

export function calculerIndice(
  epreuves: StatsEpreuve[],
  aptitudes: StatsAptitude[],
  global: StatsGlobales,
  tentatives: Pick<Tentative, "epreuve" | "faiteLe">[],
  maintenant = new Date(),
  modules: Modules = {},
): Indice {
  const mesurees = epreuves.filter((e) => e.mediane5 !== null);
  const pilotest =
    mesurees.length > 0 ? mesurees.reduce((s, e) => s + stanineEnPourcent(e.mediane5!), 0) / mesurees.length : null;

  // Couverture : parmi les aptitudes du référentiel (hors « non classées »), celles travaillées
  // au moins 3 fois sur les 60 derniers jours.
  const classees = aptitudes.filter((a) => a.id !== "non-classee");
  const aptitudeDe = new Map(epreuves.map((e) => [e.epreuve, e.aptitudeId]));
  const limite = maintenant.getTime() - COUVERTURE_JOURS * 86400000;
  const recentes = new Map<string, number>();
  for (const t of tentatives) {
    const a = aptitudeDe.get(t.epreuve);
    if (a && new Date(t.faiteLe).getTime() >= limite) recentes.set(a, (recentes.get(a) ?? 0) + 1);
  }
  const travaillees = classees.filter((a) => (recentes.get(a.id) ?? 0) >= COUVERTURE_MIN).length;
  const avecDonnees = global.tentatives > 0 && classees.length > 0;

  const composantes: Composante[] = [
    {
      id: "pilotest",
      nom: "Niveau Pilotest",
      poids: 50,
      valeur: pilotest === null ? null : arrondi(pilotest),
      detail:
        pilotest === null
          ? "Aucune épreuve n'a encore 5 tentatives."
          : `Médiane des 5 dernières Stanines de ${mesurees.length} épreuve${mesurees.length > 1 ? "s" : ""} mesurée${mesurees.length > 1 ? "s" : ""}, convertie de 1 → 0 à 9 → 100, puis moyennée.`,
    },
    {
      id: "couverture",
      nom: "Couverture",
      poids: 15,
      valeur: avecDonnees ? arrondi((travaillees / classees.length) * 100) : null,
      detail: avecDonnees
        ? `${travaillees} aptitude${travaillees > 1 ? "s" : ""} sur ${classees.length} travaillée${travaillees > 1 ? "s" : ""} au moins ${COUVERTURE_MIN} fois sur les ${COUVERTURE_JOURS} derniers jours.`
        : "Aucune tentative importée.",
    },
    {
      id: "regularite",
      nom: "Régularité",
      poids: 15,
      valeur: global.tentatives > 0 ? arrondi((global.semainesActives8 / 8) * 100) : null,
      detail:
        global.tentatives > 0
          ? `${global.semainesActives8} semaine${global.semainesActives8 > 1 ? "s" : ""} sur les 8 dernières avec au moins une tentative.`
          : "Aucune tentative importée.",
    },
    anglais(modules.anglais ?? null),
    culture(modules.culture ?? null),
  ];

  const mesure = composantes.filter((c) => c.valeur !== null);
  const partMesuree = mesure.reduce((s, c) => s + c.poids, 0);
  const valeur = partMesuree > 0 ? arrondi(mesure.reduce((s, c) => s + c.valeur! * c.poids, 0) / partMesuree) : null;
  return { valeur, partMesuree, composantes };
}

function culture(q: { bonnes: number; total: number } | null): Composante {
  const base = { id: "culture" as const, nom: "Culture aéronautique", poids: 10 };
  if (!q || q.total < CULTURE_MIN) {
    const n = q?.total ?? 0;
    return {
      ...base,
      valeur: null,
      detail: `Réponds à au moins ${CULTURE_MIN} questions de quiz sur ${CULTURE_JOURS} jours pour la mesurer (${n} pour l'instant).`,
    };
  }
  return {
    ...base,
    valeur: arrondi((q.bonnes / q.total) * 100),
    detail: `${q.bonnes} bonne${q.bonnes > 1 ? "s" : ""} réponse${q.bonnes > 1 ? "s" : ""} sur ${q.total} aux quiz des ${CULTURE_JOURS} derniers jours.`,
  };
}

function anglais(a: { niveau: NiveauAnglais; objectif: Objectif } | null): Composante {
  const base = { id: "anglais" as const, nom: "Anglais", poids: 10 };
  if (!a) return { ...base, valeur: null, detail: "Passe le test de niveau dans Anglais pour la mesurer." };
  return {
    ...base,
    valeur: valeurAnglais(a.niveau, a.objectif),
    detail: `Niveau estimé ${a.niveau === "A2" ? "A2 ou moins" : a.niveau} au dernier test d'AF Pro (estimation, pas une certification), rapporté à ton objectif ${a.objectif}.`,
  };
}
