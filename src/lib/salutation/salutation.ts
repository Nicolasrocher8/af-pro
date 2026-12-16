/** Rotation quotidienne, indexée sur le jour à Paris pour rester stable toute la journée. */
const FORMULES = [
  "Bonjour, futur pilote",
  "Salut, commandant",
  "Bonsoir, capitaine",
  "En piste, pilote !",
  "Cap sur les progrès",
  "Prêt au décollage ?",
  "À toi les commandes",
  "Bonjour, as du ciel",
  "Petit vol, grand progrès",
  "Bienvenue à bord !",
] as const;
const JOUR_MS = 86_400_000;
const JOUR_ROTATION = Date.UTC(2026, 0, 1) / JOUR_MS;

const heureParis = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "Europe/Paris" });
const jourParis = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" });

export function salutation(instant: Date, prenom: string | null): string {
  const heure = Number(heureParis.format(instant));
  const date = jourParis.format(instant);
  const jour = Math.floor(Date.parse(date) / 86_400_000);
  const jourSemaine = new Date(`${date}T12:00:00Z`).getUTCDay();
  const bonjourBonsoir = heure >= 18 || heure < 5 ? "Bonsoir" : "Bonjour";

  // Le mardi conserve « futur pilote » comme demandé. Le vendredi, on garde
  // la salutation classique avec le prénom, adaptée à l'heure.
  if (jourSemaine === 2) return `${bonjourBonsoir}, futur pilote`;
  if (jourSemaine === 5) return prenom ? `${bonjourBonsoir} ${prenom}` : bonjourBonsoir;

  // L'index varie chaque jour, et les salutations qui dépendent de l'heure
  // s'adaptent sans faire changer le texte au milieu de la journée.
  const formule = FORMULES[(jour - JOUR_ROTATION) % FORMULES.length];
  if (formule.startsWith("Bonjour,")) {
    return `${bonjourBonsoir},${formule.slice("Bonjour,".length)}`;
  }
  if (formule.startsWith("Bonsoir,")) {
    return `${bonjourBonsoir},${formule.slice("Bonsoir,".length)}`;
  }
  return formule;
}
