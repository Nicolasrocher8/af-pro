/** Teints de peau de l'avatar pilote (champ profiles.avatar_pilote_teint). Utilisable côté serveur et client. */
export const TEINTS = ["defaut", "clair", "clair_moyen", "moyen", "fonce_moyen", "fonce"] as const;
export type Teint = (typeof TEINTS)[number];

export function teintValide(x: string | null | undefined): Teint {
  return (TEINTS as readonly string[]).includes(x ?? "") ? (x as Teint) : "defaut";
}
