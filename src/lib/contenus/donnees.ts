import "server-only";

import { getUtilisateur } from "@/lib/supabase/server";
import { CULTURE_JOURS } from "@/lib/stats/indice";
import type { Fiche, Rubrique } from "./fiche";

const COLONNES = "id, slug, rubrique, titre, resume, corps, aptitude_id, niveau_fiabilite, sources, ordre, publie, publie_le, verifie_le";

/** Fiches d'une rubrique : publiées pour tous, brouillons en plus pour un administrateur (règles RLS). */
export async function fichesDe(rubrique: Rubrique) {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return [];
  const { data, error } = await supabase.from("contenus").select(COLONNES).eq("rubrique", rubrique).order("ordre").order("titre");
  if (error) console.error("fichesDe", { code: error.code, message: error.message });
  return (data ?? []) as Fiche[];
}

export async function ficheParSlug(slug: string) {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user || !/^[a-z0-9-]{2,80}$/.test(slug)) return null;
  const { data } = await supabase.from("contenus").select(COLONNES).eq("slug", slug).maybeSingle();
  return (data as Fiche | null) ?? null;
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
