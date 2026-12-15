/**
 * Échéances du candidat (étape 3e). Sa nature est toujours affichée ; une date « officielle » cite sa source.
 * Une session PSY0 peut être choisie à l'inscription ; les autres échéances sont saisies par le candidat.
 */
import { TZDate } from "@date-fns/tz";

export const ETAPES = { candidature: "Candidature", psy0: "PSY0", psy1: "PSY1", psy2: "PSY2", autre: "Autre" } as const;
export const NATURES = {
  officielle: "Date officielle",
  previsionnelle: "Date prévisionnelle",
  personnelle: "Objectif personnel",
} as const;

export type Etape = keyof typeof ETAPES;
export type Nature = keyof typeof NATURES;
export type Echeance = {
  id: string;
  etape: Etape;
  libelle: string;
  date_cible: string;
  nature: Nature;
  source_url: string | null;
};

/** « 2027-03-15T09:30 » (champ date et heure, heure de Paris) → ISO UTC. */
export function depuisChampParis(valeur: string): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(valeur);
  if (!m) return null;
  const [, a, mo, j, h, mi] = m.map(Number);
  const d = new TZDate(a, mo - 1, j, h, mi, "Europe/Paris");
  return Number.isNaN(d.getTime()) || d.getMonth() !== mo - 1 ? null : new Date(d.getTime()).toISOString();
}

/** ISO → valeur du champ date et heure, en heure de Paris. */
export function versChampParis(iso: string): string {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Paris",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(new Date(iso))
      .map((x) => [x.type, x.value]),
  );
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

export function validerEcheance(f: {
  etape: string;
  libelle: string;
  date: string;
  nature: string;
  source: string;
}): { ok: true; valeur: Omit<Echeance, "id"> } | { ok: false; erreur: string } {
  const libelle = f.libelle.trim();
  if (!libelle || libelle.length > 120) return { ok: false, erreur: "Donne un nom à cette échéance (120 caractères au plus)." };
  if (!(f.etape in ETAPES)) return { ok: false, erreur: "Choisis l'étape concernée." };
  if (!(f.nature in NATURES)) return { ok: false, erreur: "Précise la nature de la date." };
  const date = depuisChampParis(f.date);
  if (!date) return { ok: false, erreur: "La date n'est pas valide." };
  const source = f.source.trim();
  if (source && !/^https:\/\/[^\s]+\.[^\s]+$/.test(source)) {
    return { ok: false, erreur: "La source doit être une adresse web commençant par https://." };
  }
  if (f.nature === "officielle" && !source) {
    return { ok: false, erreur: "Une date officielle doit citer sa source (lien vers la page qui l'annonce)." };
  }
  return {
    ok: true,
    valeur: { etape: f.etape as Etape, libelle, date_cible: date, nature: f.nature as Nature, source_url: source || null },
  };
}

/** Prochaine échéance à venir (la plus proche), ou null. */
export function prochaine<T extends Pick<Echeance, "date_cible">>(liste: T[], maintenant = new Date()): T | null {
  return (
    liste
      .filter((e) => new Date(e.date_cible).getTime() > maintenant.getTime())
      .sort((a, b) => a.date_cible.localeCompare(b.date_cible))[0] ?? null
  );
}

/** Durée restante découpée en jours, heures, minutes, secondes (jamais négative). */
export function decomposer(ms: number) {
  const t = Math.max(0, Math.floor(ms / 1000));
  return { j: Math.floor(t / 86400), h: Math.floor((t % 86400) / 3600), min: Math.floor((t % 3600) / 60), s: t % 60 };
}
