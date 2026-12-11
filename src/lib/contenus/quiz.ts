/** Tire n éléments au hasard, sans remise (mélange de Fisher-Yates). */
export function tirerAuSort<T>(liste: T[], n: number, hasard: () => number = Math.random): T[] {
  const copie = [...liste];
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(hasard() * (i + 1));
    [copie[i], copie[j]] = [copie[j], copie[i]];
  }
  return copie.slice(0, n);
}
