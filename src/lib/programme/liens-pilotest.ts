const BASE = "https://www.pilotest.com/fr/tests/";
const SELECTION = "https://www.pilotest.com/fr/selections/preparez-la-preselection-pilotes-cadets-air-france";

const SLUGS: Record<string, string> = {
  "dominos": "dominos",
  "grilles de calculs": "grille_calculs",
  "pair ou impair": "pair_ou_impair",
  "airways": "airways",
  "formes et couleurs": "formes",
  "memory 2 back couleurs": "m2back_color",
  "m2 back numerique": "m2back_numerique",
  "empilements": "empilements",
  "formes glissees i": "formes_glissees",
  "billes": "billes",
  "cubes 2d 3d": "cubes_psy0",
  "cubes 2d 3d psy0 air france": "cubes_psy0",
  "formes glissees ii": "formes_glissees2",
  "objets 3d": "objets3d",
  "boites a mots": "boxes",
  "mots en etoile": "mots_en_etoile",
  "lecture de textes": "francais",
  "trouvez l intrus air france": "intrus_air_france",
  "lecture de textes courts": "francais",
  "psychomoteur psy0": "psychomot0",
  "psychomoteur psy0 af cadet": "psychomot0",
  "pilapt suivi ils": "cross",
  "pilapt pilotage ils": "cross",
  "culture aeronautique psy0 cadets air france": "culture_generale_aero_cadet_air_france",
  "anglais preselection cadets air france": "vtest_psy0_af",
  "anglais preselection cadets air france vtest": "vtest_psy0_af",
  "anglais cadets af": "vtest_psy0_af",
  "psychomoteur enac": "psychomot",
  "calcul mental 1": "calcul_mental1",
  "calcul mental 2": "calcul_mental2",
  "calcul mental 3": "calcul_mental3",
  "calcul mental 4": "calcul_mental4",
  "matrice changeante": "changing_matrix",
  efg: "efg",
  "patrons de cubes psy1": "cubes_psy1_cadets",
  "test des compteurs": "compteurs",
  "piece 3d rotations": "room_rotation",
  "memoire de travail i": "working_memory1",
  "memoire de travail i suite inversee": "working_memory1",
  "memoire de travail ii": "working_memory2",
  "memoire de travail ii calculs": "working_memory2",
  "matrices de raven": "raven",
  "angles a saisir": "angles2",
  "suites numeriques": "number_sequences",
  "series logiques": "series_psy0_af",
  "un mot sur deux": "un_mot_sur_deux",
};

function normaliser(nom: string) {
  return nom
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function lienPilotest(epreuve: string) {
  const slug = SLUGS[normaliser(epreuve)];
  if (!slug) return { href: SELECTION, action: "Voir les tests sur Pilotest" };
  return {
    href: `${BASE}${slug}`,
    action: slug === "vtest_psy0_af" ? "Voir la page du test" : "Ouvrir l’exercice",
  };
}
