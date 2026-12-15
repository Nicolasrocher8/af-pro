import "server-only";

import { getUtilisateur } from "@/lib/supabase/server";
import { CULTURE_JOURS } from "@/lib/stats/indice";
import type { Fiche, Rubrique } from "./fiche";

// Le texte (corps) n'est jamais lu directement : la fonction texte_fiche vérifie l'accès Premium.
const COLONNES = "id, slug, rubrique, titre, resume, aptitude_id, niveau_fiabilite, sources, ordre, publie, premium, publie_le, verifie_le";

/** Fiches d'une rubrique : publiées pour tous, brouillons en plus pour un administrateur (règles RLS). */
export async function fichesDe(rubrique: Rubrique) {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return [];
  const { data, error } = await supabase.from("contenus").select(COLONNES).eq("rubrique", rubrique).order("ordre").order("titre");
  if (error) console.error("fichesDe", { code: error.code, message: error.message });
  return (data ?? []) as Omit<Fiche, "corps">[];
}

export async function ficheParSlug(slug: string) {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user || !/^[a-z0-9-]{2,80}$/.test(slug)) return null;
  const { data } = await supabase.from("contenus").select(COLONNES).eq("slug", slug).maybeSingle();
  if (!data) return null;
  return { ...(data as Omit<Fiche, "corps">), corps: await texteFiche(data.id) };
}

/** Texte d'une fiche, ou null si elle est Premium et que le candidat n'y a pas accès. */
export async function texteFiche(id: string) {
  const { supabase } = await getUtilisateur();
  if (!supabase) return null;
  const { data, error } = await supabase.rpc("texte_fiche", { p_id: id });
  if (error) console.error("texteFiche", { code: error.code, message: error.message });
  return typeof data === "string" ? data : null;
}

export async function estAdmin() {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return false;
  const { data } = await supabase.rpc("est_admin");
  return data === true;
}

/** Réponses aux quiz de culture du candidat connecté sur la période de l'indice. */
export async function bilanQuiz() {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return { bonnes: 0, total: 0 };
  const depuis = new Date(Date.now() - CULTURE_JOURS * 86400000).toISOString();
  const { data, error } = await supabase.from("quiz_reponses").select("correcte").gte("repondu_le", depuis).limit(5000);
  if (error) console.error("bilanQuiz", { code: error.code, message: error.message });
  const reponses = data ?? [];
  return { bonnes: reponses.filter((r) => r.correcte).length, total: reponses.length };
}

/** Temps actif cumulé sur les fiches PSY2, en secondes. Null si le suivi n'est pas disponible. */
export async function bilanTempsCoursPsy2(): Promise<number | null> {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return null;
  const { data, error } = await supabase.from("temps_cours_psy2").select("secondes").eq("user_id", user.id);
  if (error) {
    console.error("bilanTempsCoursPsy2", { code: error.code, message: error.message });
    return null;
  }
  return (data ?? []).reduce((total, ligne) => total + ligne.secondes, 0);
}
