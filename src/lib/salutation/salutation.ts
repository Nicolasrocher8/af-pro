/**
 * Salutation de l'accueil selon l'heure de Paris : « Hey » tôt le matin, « Bonjour » la journée, « Bonsoir » le soir.
 * Le mardi et le dimanche, elle s'adresse au candidat comme à un futur pilote ; la formule reste stable toute la journée.
 */
const FORMULES: { de: number; a: number; mots: string[] }[] = [
  { de: 5, a: 9, mots: ["Hey", "Bonjour", "Salut"] },
  { de: 9, a: 18, mots: ["Bonjour", "Salut", "Bonjour"] },
  { de: 18, a: 23, mots: ["Bonsoir", "Bonsoir", "Salut"] },
];
const NUIT = ["Bonsoir", "Hey"];

const heureParis = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "Europe/Paris" });
const jourParis = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" });

export function salutation(instant: Date, prenom: string | null): string {
  const heure = Number(heureParis.format(instant));
  const date = jourParis.format(instant);
  const jour = Math.floor(Date.parse(date) / 86_400_000);
  const jourSemaine = new Date(`${date}T12:00:00Z`).getUTCDay();
  if (jourSemaine === 0 || jourSemaine === 2) {
    return `${heure >= 18 || heure < 5 ? "Bonsoir" : "Bonjour"} futur pilote`;
  }
  const mots = FORMULES.find((f) => heure >= f.de && heure < f.a)?.mots ?? NUIT;
  const mot = mots[jour % mots.length];
  return prenom ? `${mot} ${prenom}` : mot;
}
