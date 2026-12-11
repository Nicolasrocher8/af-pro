export const CHOIX_LOGO = ["auto", "clair", "sombre"] as const;
export type ChoixLogo = (typeof CHOIX_LOGO)[number];
export const COOKIE_LOGO = "afpro-logo";

export const lireChoixLogo = (valeur: string | undefined): ChoixLogo =>
  (CHOIX_LOGO as readonly string[]).includes(valeur ?? "") ? (valeur as ChoixLogo) : "auto";

/** Version du logo pour l'icône de l'écran d'accueil : le choix du candidat, sinon son apparence (sombre par défaut). */
export function versionIcone(choix: ChoixLogo, theme: "clair" | "sombre" | undefined): "clair" | "sombre" {
  if (choix !== "auto") return choix;
  return theme === "clair" ? "clair" : "sombre";
}
