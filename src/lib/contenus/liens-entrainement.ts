const TESTS_PSY0: Record<string, string> = {
  dominos: "dominos",
  "grilles-de-calculs": "grille_calculs",
  "pair-ou-impair": "pair_ou_impair",
  airways: "airways",
  "formes-et-couleurs": "formes",
  "memory-2-back-couleurs": "m2back_color",
  billes: "billes",
  "cubes-2d-3d": "cubes_psy0",
  "formes-glissees-ii": "formes_glissees2",
  "objets-3d": "objets3d",
  "boites-a-mots": "boxes",
  "psychomoteur-psy0": "psychomot0",
};

const BASE_PILOTEST = "https://www.pilotest.com/fr/tests/";

export function lienEntrainement(theme: "psy0" | "psy1", slug: string, source: string) {
  if (theme === "psy0") {
    const test = TESTS_PSY0[slug];
    return test ? `${BASE_PILOTEST}${test}` : null;
  }

  if (slug === "intrus-efg-raven") return `${BASE_PILOTEST}efg`;
  if (slug === "matrices-de-raven") return `${BASE_PILOTEST}apm`;
  return source.startsWith(BASE_PILOTEST) ? source : null;
}

export function libelleEntrainement(slug: string) {
  return slug === "intrus-efg-raven"
    ? "Tester un exercice de référence (EFG) ↗"
    : "Ouvrir l’exercice sur Pilotest ↗";
}
