import type { StatsEpreuve } from "./calculs";

type TentativesParEpreuve = Pick<StatsEpreuve, "epreuve" | "tentatives">[];

// Durées de passation publiées par Pilotest, en secondes, lorsqu'elles sont disponibles.
// Références : /fr/tests/grille_calculs, /fr/tests/billes, /fr/tests/formes,
// /fr/tests/m2back_color, /fr/tests/working_memory1, /fr/tests/working_memory2,
// /fr/tests/objets3d, /fr/tests/calcul_mental1, /fr/tests/calcul_mental2,
// /fr/tests/calcul_mental4 et le débriefing psy1 d'octobre 2026 pour les compteurs.
const DUREES_SECONDES: Record<string, number> = {
  "grilles de calculs": 450,
  billes: 800,
  "formes et couleurs": 102,
  "memory 2 back couleurs": 155,
  "mémoire de travail i": 180,
  "mémoire de travail ii": 540,
  "objets 3d": 200,
  "calcul mental 1": 210,
  "calcul mental 2": 360,
  "calcul mental 4": 240,
  compteurs: 360,
};

const DUREE_PROVISOIRE_SECONDES = 5 * 60;

function normaliser(nom: string) {
  return nom.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("fr-FR").trim();
}

export function dureeParEpreuve(nom: string) {
  const cle = normaliser(nom);
  const entree = Object.entries(DUREES_SECONDES).find(([libelle]) => normaliser(libelle) === cle);
  if (entree) return entree[1];
  if (cle.includes("compteur")) return DUREES_SECONDES.compteurs;
  return DUREE_PROVISOIRE_SECONDES;
}

/** Estime le temps de passation cumulé à partir des tentatives conservées dans les imports. */
export function estimerTempsPilotest(epreuves: TentativesParEpreuve) {
  const tentatives = epreuves.reduce((total, e) => total + e.tentatives, 0);
  const secondesCalculees = epreuves.reduce((total, e) => total + e.tentatives * dureeParEpreuve(e.epreuve), 0);
  const secondes = Math.round(secondesCalculees * 1.3);
  const totalMinutes = Math.round(secondes / 60);
  const heures = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const libelle = tentatives === 0
    ? "0 min"
    : heures > 0
      ? `${heures} h ${String(minutes).padStart(2, "0")} min`
      : `${Math.max(1, minutes)} min`;

  return { tentatives, secondes, libelle };
}
