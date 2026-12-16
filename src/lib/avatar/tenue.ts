/** Tenues du personnage pilote (partagé entre le serveur et le navigateur). */
export const TENUES = ["uniforme", "ete", "combinaison", "decontracte"] as const;
export type Tenue = (typeof TENUES)[number];

export const NOMS_TENUES: Record<Tenue, string> = {
  uniforme: "Uniforme",
  ete: "Tenue d’été",
  combinaison: "Combinaison de vol",
  decontracte: "Décontractée",
};

export function tenueValide(x: string | null | undefined): Tenue {
  return (TENUES as readonly string[]).includes(x ?? "") ? (x as Tenue) : "uniforme";
}
