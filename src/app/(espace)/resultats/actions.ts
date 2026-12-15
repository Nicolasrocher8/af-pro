"use server";

import { revalidatePath } from "next/cache";
import { classerPourImport, FormatNonReconnu, lireExport, type Rejet } from "@/lib/pilotest/lecteur";
import { getUtilisateur } from "@/lib/supabase/server";

/** 900 Ko : environ 15 000 tentatives, sous la limite d'envoi de 1 Mo. */
const TAILLE_MAX = 900 * 1024;

export type Apercu = {
  fichier: string;
  lues: number;
  nouvelles: number;
  dejaImportees: number;
  rejets: Rejet[];
  identiquesDansFichier: number;
  epreuves: number;
  /** Épreuves absentes du référentiel : elles seront importées, mais non classées par aptitude. */
  epreuvesInconnues: string[];
  premiere: string | null;
  derniere: string | null;
};

export type EtatImport =
  | { etape: "choix"; erreur?: string }
  | { etape: "apercu"; apercu: Apercu }
  | { etape: "fait"; lues: number; nouvelles: number; dejaImportees: number; rejetees: number };

async function lireFichier(f: FormData) {
  const fichier = f.get("fichier");
  if (!(fichier instanceof File) || fichier.size === 0) return { erreur: "Choisis d'abord ton export Pilotest (fichier CSV)." };
  if (fichier.size > TAILLE_MAX) return { erreur: "Ce fichier dépasse 900 Ko : ce n'est sans doute pas un export Pilotest." };
  const nom = fichier.name.slice(0, 200) || "export.csv";
  try {
    return { nom, resultat: lireExport(await fichier.text()) };
  } catch (e) {
    if (e instanceof FormatNonReconnu) return { erreur: e.message };
    throw e;
  }
}

/** Toutes les clés déjà en base pour ce candidat (lues par paquets de 1 000, la limite de Supabase). */
async function clesEnBase(supabase: NonNullable<Awaited<ReturnType<typeof getUtilisateur>>["supabase"]>) {
  const cles: string[] = [];
  for (let debut = 0; ; debut += 1000) {
    const { data, error } = await supabase.from("tentatives").select("cle").order("id").range(debut, debut + 999);
    if (error) throw new Error(error.message);
    cles.push(...data.map((d) => d.cle as string));
    if (data.length < 1000) return cles;
  }
}

/** Point d'entrée unique : « apercu » lit sans rien enregistrer, « importer » enregistre, « annuler » revient au choix. */
export async function traiterImport(_: EtatImport, f: FormData): Promise<EtatImport> {
  const mode = f.get("mode");
  if (mode === "annuler") return { etape: "choix" };
  if (mode === "importer") return importer(f);
  return previsualiser(f);
}

/** Étape 1 : lecture et compte rendu, sans rien enregistrer. */
async function previsualiser(f: FormData): Promise<EtatImport> {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return { etape: "choix", erreur: "Connexion requise." };
  const lu = await lireFichier(f);
  if ("erreur" in lu) return { etape: "choix", erreur: lu.erreur };
  const { lues, rejets, identiquesDansFichier } = lu.resultat;
  if (lues.length === 0) {
    return { etape: "choix", erreur: rejets.length ? `Aucune ligne lisible (${rejets.length} rejetée(s)).` : "Ce fichier ne contient aucune tentative." };
  }

  const [cles, referentiel] = await Promise.all([clesEnBase(supabase), supabase.from("epreuves").select("nom_pilotest")]);
  const { nouvelles, dejaImportees } = classerPourImport(lues, cles);
  const connues = new Set((referentiel.data ?? []).map((e) => e.nom_pilotest as string));
  const noms = [...new Set(lues.map((t) => t.epreuve))];
  const dates = lues.map((t) => t.faiteLe).sort();

  return {
    etape: "apercu",
    apercu: {
      fichier: lu.nom,
      lues: lues.length,
      nouvelles: nouvelles.length,
      dejaImportees: dejaImportees.length,
      rejets,
      identiquesDansFichier,
      epreuves: noms.length,
      epreuvesInconnues: noms.filter((n) => !connues.has(n)).sort(),
      premiere: dates[0] ?? null,
      derniere: dates.at(-1) ?? null,
    },
  };
}

/** Étape 2 : le candidat confirme ; le fichier est relu sur le serveur puis enregistré par la base. */
async function importer(f: FormData): Promise<EtatImport> {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return { etape: "choix", erreur: "Connexion requise." };
  const lu = await lireFichier(f);
  if ("erreur" in lu) return { etape: "choix", erreur: lu.erreur };
  const { lues, rejets, identiquesDansFichier, format } = lu.resultat;

  const { data, error } = await supabase.rpc("importer_pilotest", {
    p_fichier_nom: lu.nom,
    p_format: format,
    p_lues: lues.map(({ epreuve, scorePct, stanine, faiteLe, dateTexte, brut }) => ({ epreuve, scorePct, stanine, faiteLe, dateTexte, brut })),
    p_rejets: rejets,
    p_identiques: identiquesDansFichier,
  });
  if (error) {
    console.error("importer_pilotest", { code: error.code, message: error.message });
    return { etape: "choix", erreur: "L'import n'a pas pu être enregistré. Rien n'a été ajouté. Réessaie dans un instant." };
  }
  const r = data as { lues: number; nouvelles: number; deja_importees: number };
  revalidatePath("/resultats");
  revalidatePath("/");
  return { etape: "fait", lues: r.lues, nouvelles: r.nouvelles, dejaImportees: r.deja_importees, rejetees: rejets.length };
}
