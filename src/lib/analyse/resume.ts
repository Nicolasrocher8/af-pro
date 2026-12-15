/**
 * Résumé chiffré envoyé à l'IA. Tout ce qu'elle peut citer est ici, calculé par le code :
 * elle ne voit ni le nom, ni l'e-mail, ni les tentatives une à une.
 */
import { SEUIL_ECART, SEUIL_TENTATIVES, type StatsAptitude, type StatsEpreuve, type StatsGlobales } from "../stats/calculs";
import type { Indice } from "../stats/indice";

const un = (x: number) => Math.round(x * 10) / 10;
const jour = (iso: string) => iso.slice(0, 10);

export type ResumeAnalyse = {
  regles: {
    tentatives_minimum_par_epreuve: number;
    ecart_minimum_signale: number;
    echelle_stanine: [number, number];
    nombre_maximum_de_priorites: number;
  };
  global: {
    tentatives: number;
    tentatives_30_derniers_jours: number;
    semaines_actives_sur_les_8_dernieres: number;
    epreuves_travaillees: number;
    epreuves_mesurees: number;
    premiere_tentative: string;
    derniere_tentative: string;
  };
  indices_preparation_par_etape: {
    etape: string;
    valeur: number | null;
    part_mesuree_pct: number;
    criteres: { nom: string; valeur: number | null }[];
  }[];
  aptitudes: { nom: string; niveau_stanine: number | null; tentatives: number }[];
  epreuves_mesurees: {
    nom: string;
    tentatives: number;
    mediane_5_dernieres: number;
    mediane_5_precedentes: number | null;
    ecart: number | null;
    tendance: "hausse" | "stable" | "baisse" | "moins de 10 tentatives";
    meilleure_stanine: number;
    derniere_tentative: string;
  }[];
  epreuves_trop_peu_de_donnees: { nom: string; tentatives: number }[];
};

/** Il faut au moins une épreuve mesurée (5 tentatives) pour que l'analyse ait un sens. */
export function analysable(epreuves: StatsEpreuve[]) {
  return epreuves.some((e) => e.mediane5 !== null);
}

/** Synthèse déterministe des tendances : elle ne dépend pas de la formulation du modèle IA. */
export function tendanceFactuelle(epreuves: StatsEpreuve[]) {
  const groupe = {
    baisse: epreuves.filter((e) => e.tendance === "baisse").map((e) => e.epreuve),
    stable: epreuves.filter((e) => e.tendance === "stable").map((e) => e.epreuve),
    hausse: epreuves.filter((e) => e.tendance === "hausse").map((e) => e.epreuve),
    aConfirmer: epreuves.filter((e) => e.tendance === "insuffisant").map((e) => e.epreuve),
  };
  const liste = (noms: string[]) => noms.join(", ");
  const constats = [
    groupe.baisse.length ? `en baisse pour ${liste(groupe.baisse)}` : null,
    groupe.stable.length ? `sans progression mesurée pour ${liste(groupe.stable)}` : null,
    groupe.hausse.length ? `en progression pour ${liste(groupe.hausse)}` : null,
    groupe.aConfirmer.length ? `à confirmer faute d'historique suffisant pour ${liste(groupe.aConfirmer)}` : null,
  ].filter((constat): constat is string => constat !== null);
  return constats.length ? `Évolution mesurée : ${constats.join(" ; ")}.` : "Évolution non mesurable avec les données disponibles.";
}

export function construireResume(
  epreuves: StatsEpreuve[],
  aptitudes: StatsAptitude[],
  global: StatsGlobales,
  indice: Indice,
): ResumeAnalyse {
  const mesurees = epreuves.filter((e) => e.mediane5 !== null);
  return {
    regles: {
      tentatives_minimum_par_epreuve: SEUIL_TENTATIVES,
      ecart_minimum_signale: SEUIL_ECART,
      echelle_stanine: [1, 9],
      nombre_maximum_de_priorites: 3,
    },
    global: {
      tentatives: global.tentatives,
      tentatives_30_derniers_jours: global.tentatives30j,
      semaines_actives_sur_les_8_dernieres: global.semainesActives8,
      epreuves_travaillees: global.epreuves,
      epreuves_mesurees: global.epreuvesMesurees,
      premiere_tentative: global.premiere ? jour(global.premiere) : "",
      derniere_tentative: global.derniere ? jour(global.derniere) : "",
    },
    indices_preparation_par_etape: indice.phases.map((p) => ({
      etape: p.nom,
      valeur: p.valeur,
      part_mesuree_pct: p.partMesuree,
      criteres: p.criteres.map((c) => ({ nom: c.nom, valeur: c.valeur })),
    })),
    aptitudes: aptitudes
      .filter((a) => a.tentatives > 0)
      .map((a) => ({ nom: a.nom, niveau_stanine: a.niveau === null ? null : un(a.niveau), tentatives: a.tentatives })),
    epreuves_mesurees: mesurees
      .map((e) => ({
        nom: e.epreuve,
        tentatives: e.tentatives,
        mediane_5_dernieres: e.mediane5!,
        mediane_5_precedentes: e.medianePrecedente,
        ecart: e.medianePrecedente === null ? null : un(e.mediane5! - e.medianePrecedente),
        tendance: e.tendance === "insuffisant" ? ("moins de 10 tentatives" as const) : e.tendance,
        meilleure_stanine: e.meilleureStanine,
        derniere_tentative: jour(e.derniere),
      }))
      .sort((a, b) => a.mediane_5_dernieres - b.mediane_5_dernieres),
    epreuves_trop_peu_de_donnees: epreuves
      .filter((e) => e.mediane5 === null)
      .map((e) => ({ nom: e.epreuve, tentatives: e.tentatives })),
  };
}
