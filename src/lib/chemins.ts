/** Suite autorisée après un lien d'e-mail : un chemin interne seulement, jamais une autre adresse. */
export function suiteSure(suite: string | null | undefined) {
  if (!suite || !suite.startsWith("/") || suite.startsWith("//") || suite.includes("\\")) return "/";
  return suite;
}
