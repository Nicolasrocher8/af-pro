import { fr } from "./fr";

export type Langue = "fr";

// Une seule langue au lancement. Ajouter « en » ou « es » = un fichier de même forme que fr.ts.
const dictionnaires = { fr } as const;

export function textes(langue: Langue = "fr") {
  return dictionnaires[langue];
}
