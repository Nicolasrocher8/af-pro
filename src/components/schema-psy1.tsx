import type { ExercicePsy1 } from "@/lib/contenus/psy1-exercices";

const IMAGES_PILOTEST: Record<string, string> = {
  "psychomoteur-enac": "psychomot0",
  "calcul-mental-1": "calcul_mental1",
  "calcul-mental-2": "calcul_mental2",
  "calcul-mental-3": "calcul_mental3",
  "calcul-mental-4": "calcul_mental4",
  "matrice-changeante": "changing_matrix",
  efg: "efg",
  "intrus-efg-raven": "efg",
  "patrons-de-cubes-psy1": "cubes_psy1_cadets",
  compteurs: "compteurs",
  "piece-3d-rotations": "room_rotation",
  "memoire-de-travail-i": "working_memory1",
  "memoire-de-travail-ii": "working_memory2",
  "matrices-de-raven": "raven",
  "angles-a-saisir": "angles2",
  "suites-numeriques": "number_sequences",
  "lecture-de-textes-courts": "text_reading",
};

/** Capture d’exemple Pilotest affichée sur les cartes de méthodes PSY1. */
export function SchemaPsy1({ exercice }: { exercice: ExercicePsy1 }) {
  const image = IMAGES_PILOTEST[exercice.slug];
  if (!image) return null;

  return (
    <figure className="overflow-hidden rounded-lg bg-surligneur">
      <img
        src={`https://www.pilotest.com/images/tests_img/${image}/fr-640.png`}
        alt={`Capture d’exemple Pilotest pour ${exercice.titre}`}
        loading="lazy"
        className="aspect-[16/9] w-full rounded-md object-contain"
      />
    </figure>
  );
}
