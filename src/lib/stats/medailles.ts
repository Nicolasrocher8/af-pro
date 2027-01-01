import type { StatsGlobales } from "./calculs";
import type { Indice } from "./indice";

export type PalierMedaille = { nom: string; seuil: number };
export type SerieMedailles = {
  id: "indice" | "tentatives" | "epreuves" | "semaines";
  titre: string;
  description: string;
  valeur: number | null;
  unite: "point" | "tentative" | "épreuve" | "semaine";
  paliers: PalierMedaille[];
};

type DonneesMedailles = {
  indice: Indice;
  global: StatsGlobales;
  calendrier: { date: string }[];
};

const PALIERS_INDICE: PalierMedaille[] = [
  { nom: "Bronze", seuil: 25 },
  { nom: "Argent", seuil: 50 },
  { nom: "Or", seuil: 75 },
  { nom: "Platine", seuil: 90 },
];

function semainesActives(calendrier: { date: string }[]) {
  const semaines = new Set<string>();
  for (const { date } of calendrier) {
    const jour = new Date(`${date}T12:00:00Z`);
    if (Number.isNaN(jour.getTime())) continue;
    const depuisLundi = (jour.getUTCDay() + 6) % 7;
    jour.setUTCDate(jour.getUTCDate() - depuisLundi);
    semaines.add(jour.toISOString().slice(0, 10));
  }
  return semaines.size;
}

/** Des jalons de préparation et de pratique, sans les présenter comme des chances d'admission. */
export function construireSeriesMedailles(stats: DonneesMedailles | null): SerieMedailles[] {
  return [
    {
      id: "indice",
      titre: "Indice de préparation",
      description: "Paliers du repère global MyCadet, calculé à partir des données disponibles.",
      valeur: stats?.indice.valeur ?? null,
      unite: "point",
      paliers: PALIERS_INDICE,
    },
    {
      id: "tentatives",
      titre: "Tentatives Pilotest",
      description: "Chaque résultat importé compte dans ce total.",
      valeur: stats?.global.tentatives ?? 0,
      unite: "tentative",
      paliers: [
        { nom: "Premier envol", seuil: 1 },
        { nom: "En route", seuil: 10 },
        { nom: "Régulier", seuil: 40 },
        { nom: "Endurant", seuil: 100 },
      ],
    },
    {
      id: "epreuves",
      titre: "Épreuves mesurées",
      description: "Une épreuve est mesurée après cinq tentatives, comme dans tes résultats.",
      valeur: stats?.global.epreuvesMesurees ?? 0,
      unite: "épreuve",
      paliers: [
        { nom: "Première mesure", seuil: 1 },
        { nom: "Curieux", seuil: 3 },
        { nom: "Polyvalent", seuil: 5 },
        { nom: "Explorateur", seuil: 10 },
      ],
    },
    {
      id: "semaines",
      titre: "Semaines actives",
      description: "Nombre de semaines avec au moins un résultat importé, sur tout ton historique.",
      valeur: stats ? semainesActives(stats.calendrier) : 0,
      unite: "semaine",
      paliers: [
        { nom: "Décollage", seuil: 1 },
        { nom: "Rythme", seuil: 4 },
        { nom: "Persévérance", seuil: 12 },
        { nom: "Cap maintenu", seuil: 25 },
      ],
    },
  ];
}

export function compterMedaillesObtenues(series: SerieMedailles[]) {
  return series.reduce(
    (total, serie) => total + serie.paliers.filter((palier) => serie.valeur !== null && serie.valeur >= palier.seuil).length,
    0,
  );
}

export const TOTAL_MEDAILLES = 16;
