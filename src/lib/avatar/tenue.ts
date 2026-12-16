/** Tenues du personnage pilote : uniformes uniquement (partagé entre le serveur et le navigateur). */
export const TENUES = ["uniforme", "ete"] as const;
export type Tenue = (typeof TENUES)[number];

export const NOMS_TENUES: Record<Tenue, string> = {
  uniforme: "Uniforme",
  ete: "Tenue d’été",
};

export function tenueValide(x: string | null | undefined): Tenue {
  return (TENUES as readonly string[]).includes(x ?? "") ? (x as Tenue) : "uniforme";
}
