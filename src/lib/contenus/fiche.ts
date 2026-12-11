// Fiches pédagogiques : types et contrôle du formulaire d'administration (le même contrôle existe dans la base).

export const RUBRIQUES = {
  psy0: "PSY0",
  psy1: "PSY1",
  psy2: "PSY2",
  culture: "Culture aéronautique",
  anglais: "Anglais",
} as const;
export type Rubrique = keyof typeof RUBRIQUES;

export const NIVEAUX = ["N1", "N2", "N3", "N4"] as const;
export type Niveau = (typeof NIVEAUX)[number];

export type Source = { nom: string; url: string; consulte_le: string };

export type Fiche = {
  id: string;
  slug: string;
  rubrique: Rubrique;
  titre: string;
  resume: string;
  /** Null quand la fiche est Premium et que le candidat n'y a pas accès. */
  corps: string | null;
  aptitude_id: string | null;
  niveau_fiabilite: Niveau;
  sources: Source[];
  ordre: number;
  publie: boolean;
  premium: boolean;
  publie_le: string;
  verifie_le: string;
};

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Une source par ligne : « Nom | https://adresse | 2026-12-11 ». */
export function lireSources(texte: string): { ok: true; sources: Source[] } | { ok: false; erreur: string } {
  const sources: Source[] = [];
  const lignes = texte.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  for (const [i, ligne] of lignes.entries()) {
    const [nom, url, date] = ligne.split("|").map((p) => p.trim());
    if (!nom || nom.length > 200) return { ok: false, erreur: `Source ${i + 1} : nom manquant ou trop long.` };
    if (!url || !/^https:\/\/\S+$/.test(url)) return { ok: false, erreur: `Source ${i + 1} : l'adresse doit commencer par https://.` };
    if (!date || !DATE.test(date)) return { ok: false, erreur: `Source ${i + 1} : date de consultation au format 2026-12-11.` };
    sources.push({ nom, url, consulte_le: date });
  }
  if (sources.length > 12) return { ok: false, erreur: "12 sources au plus." };
  return { ok: true, sources };
}

export const ecrireSources = (sources: Source[]) => sources.map((s) => `${s.nom} | ${s.url} | ${s.consulte_le}`).join("\n");

export type ChampsFiche = Omit<Fiche, "id">;

export function validerFiche(f: Record<string, string>): { ok: true; valeur: ChampsFiche } | { ok: false; erreur: string } {
  const slug = (f.slug ?? "").trim();
  const titre = (f.titre ?? "").trim();
  const resume = (f.resume ?? "").trim();
  const corps = (f.corps ?? "").trim();
  const rubrique = f.rubrique as Rubrique;
  const niveau = f.niveau as Niveau;
  if (!/^[a-z0-9-]{2,80}$/.test(slug)) return { ok: false, erreur: "Adresse : 2 à 80 caractères, minuscules, chiffres et tirets." };
  if (!(rubrique in RUBRIQUES)) return { ok: false, erreur: "Choisis une rubrique." };
  if (!titre || titre.length > 140) return { ok: false, erreur: "Titre : 1 à 140 caractères." };
  if (resume.length > 300) return { ok: false, erreur: "Résumé : 300 caractères au plus." };
  if (!corps || corps.length > 30000) return { ok: false, erreur: "Le texte de la fiche est vide ou trop long." };
  if (!NIVEAUX.includes(niveau)) return { ok: false, erreur: "Choisis un niveau de fiabilité." };
  const s = lireSources(f.sources ?? "");
  if (!s.ok) return s;
  if (niveau !== "N4" && s.sources.length === 0) {
    return { ok: false, erreur: "Une fiche N1, N2 ou N3 doit citer au moins une source." };
  }
  const ordre = Number(f.ordre ?? 0);
  if (!Number.isInteger(ordre) || Math.abs(ordre) > 10000) return { ok: false, erreur: "Ordre : un nombre entier." };
  for (const [champ, nom] of [["publie_le", "publication"], ["verifie_le", "vérification"]] as const) {
    if (!DATE.test(f[champ] ?? "")) return { ok: false, erreur: `Date de ${nom} invalide.` };
  }
  return {
    ok: true,
    valeur: {
      slug,
      rubrique,
      titre,
      resume,
      corps,
      aptitude_id: f.aptitude ? f.aptitude : null,
      niveau_fiabilite: niveau,
      sources: s.sources,
      ordre,
      publie: f.publie === "on",
      premium: f.premium === "on",
      publie_le: f.publie_le,
      verifie_le: f.verifie_le,
    },
  };
}
