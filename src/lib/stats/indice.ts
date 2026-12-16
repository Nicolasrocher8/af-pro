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
  /** Scores de préparation par étape. Ce ne sont jamais des probabilités de réussite. */
  phases: IndicePhase[];
};

export type IndicePhase = {
  id: "psy0" | "psy1" | "psy2";
  nom: string;
  valeur: number | null;
  /** Poids des critères pour lesquels on a des données, sur 100. */
  partMesuree: number;
  detail: string;
  criteres: { nom: string; poids: number; valeur: number | null; detail: string }[];
};

/** Fenêtre de la couverture et nombre minimal de tentatives par aptitude. */
export const COUVERTURE_JOURS = 60;
export const COUVERTURE_MIN = 3;

/** Culture aéro : taux de réussite aux quiz des 60 derniers jours, à partir de 10 réponses. */
export const CULTURE_JOURS = 60;
export const CULTURE_MIN = 10;

/** Une heure de lecture active des fiches PSY2 donne 100/100 au critère de suivi des cours. */
export const PSY2_COURS_CIBLE_SECONDES = 60 * 60;

/** Mesures des modules MyCadet (phase 4), déjà filtrées sur leur période. */
export type Modules = {
  culture?: { bonnes: number; total: number } | null;
  /** Dernier test de niveau de MyCadet et objectif choisi par le candidat. */
  anglais?: { niveau: NiveauAnglais; objectif: Objectif } | null;
  /** Fiches PSY2 : temps actif cumulé en secondes. */
  tempsCoursPsy2Secondes?: number | null;
  /** Phases déclarées dans le référentiel des épreuves Pilotest. */
  phasesParEpreuve?: Record<string, string[]>;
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
  return {
    valeur,
    partMesuree,
    composantes,
    phases: [
      indiceStaninesPhase("psy0", "PSY0", epreuves, modules.phasesParEpreuve ?? {}),
      indiceStaninesPhase("psy1", "PSY1", epreuves, modules.phasesParEpreuve ?? {}),
      indicePsy2(modules.anglais ?? null, modules.tempsCoursPsy2Secondes ?? null),
    ],
  };
}

function indiceStaninesPhase(
  id: "psy0" | "psy1",
  nom: "PSY0" | "PSY1",
  epreuves: StatsEpreuve[],
  phasesParEpreuve: Record<string, string[]>,
): IndicePhase {
  const nombreAuProgramme = Object.values(phasesParEpreuve).filter((phases) => phases.includes(id)).length;
  const auProgramme = epreuves.filter((e) => (phasesParEpreuve[e.epreuve] ?? []).includes(id));
  const mesurees = auProgramme.filter((e) => e.mediane5 !== null);
  const valeur = mesurees.length
    ? arrondi(mesurees.reduce((s, e) => s + stanineEnPourcent(e.mediane5!), 0) / mesurees.length)
    : null;
  return {
    id,
    nom,
    valeur,
    partMesuree: nombreAuProgramme ? arrondi((mesurees.length / nombreAuProgramme) * 100) : 0,
    detail: mesurees.length
      ? `${mesurees.length} épreuve${mesurees.length > 1 ? "s" : ""} mesurée${mesurees.length > 1 ? "s" : ""} sur ${nombreAuProgramme} au programme.`
      : "Aucune épreuve de cette étape n'a encore 5 tentatives.",
    criteres: [
      {
        nom: "Stanines Pilotest",
        poids: 100,
        valeur,
        detail: mesurees.length
          ? `Moyenne des médianes des 5 dernières tentatives sur ${mesurees.length} épreuve${mesurees.length > 1 ? "s" : ""}, converties de Stanine 1 → 0 à 9 → 100.`
          : "Il faut 5 tentatives par épreuve pour la mesurer.",
      },
    ],
  };
}

function indicePsy2(
  anglais: { niveau: NiveauAnglais; objectif: Objectif } | null,
  tempsCoursSecondes: number | null,
): IndicePhase {
  const minutes = tempsCoursSecondes === null ? 0 : Math.floor(tempsCoursSecondes / 60);
  const coursMesure = (tempsCoursSecondes ?? 0) > 0;
  const scoreCours = coursMesure ? Math.min(100, arrondi(((tempsCoursSecondes ?? 0) / PSY2_COURS_CIBLE_SECONDES) * 100)) : null;
  const criteres = [
    {
      nom: "Anglais",
      poids: 50,
      valeur: anglais ? valeurAnglais(anglais.niveau, anglais.objectif) : null,
      detail: anglais
        ? `Niveau estimé ${anglais.niveau} rapporté à ton objectif ${anglais.objectif}.`
        : "Passe le test de niveau d'anglais pour ajouter ce critère.",
    },
    {
      nom: "Cours PSY2",
      poids: 50,
      valeur: scoreCours,
      detail: coursMesure
        ? `${minutes} minute${minutes > 1 ? "s" : ""} active${minutes > 1 ? "s" : ""} sur les fiches PSY2 ; le critère atteint 100 après ${PSY2_COURS_CIBLE_SECONDES / 60} minutes.`
        : "Le temps actif sur les fiches PSY2 apparaîtra ici après leur lecture.",
    },
  ];
  const mesurees = criteres.filter((c) => c.valeur !== null);
  const partMesuree = mesurees.reduce((s, c) => s + c.poids, 0);
  const valeur = partMesuree
    ? arrondi(mesurees.reduce((s, c) => s + c.valeur! * c.poids, 0) / partMesuree)
    : null;
  return {
    id: "psy2",
    nom: "PSY2",
    valeur,
    partMesuree,
    detail: partMesuree ? `${partMesuree} % des critères sont mesurés.` : "Passe le test d'anglais et consulte les fiches PSY2 pour commencer.",
    criteres,
  };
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
    detail: `Niveau estimé ${a.niveau === "A2" ? "A2 ou moins" : a.niveau} au dernier test de MyCadet (estimation, pas une certification), rapporté à ton objectif ${a.objectif}.`,
  };
}
