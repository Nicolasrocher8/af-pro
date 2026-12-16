export const SESSIONS_PSY0 = [
  { date: "2027-06-14", libelle: "14 juin 2027", libelleChoix: "Été 2027" },
  { date: "2028-06-14", libelle: "14 juin 2028", libelleChoix: "Été 2028" },
  { date: "2029-06-14", libelle: "14 juin 2029", libelleChoix: "Été 2029" },
  { date: "2030-06-14", libelle: "14 juin 2030", libelleChoix: "Été 2030" },
] as const;

export function trouverSessionPsy0(date: string) {
  return SESSIONS_PSY0.find((session) => session.date === date) ?? null;
}

export function estSessionPsy0Choisie(echeance: { etape: string; libelle: string; date_cible: string }) {
  if (echeance.etape !== "psy0") return false;
  const session = trouverSessionPsy0(echeance.date_cible.slice(0, 10));
  return session !== null && echeance.libelle === `Session PSY0 visée · ${session.libelle}`;
}
