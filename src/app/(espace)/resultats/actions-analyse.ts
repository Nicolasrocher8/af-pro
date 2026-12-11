"use server";

import Anthropic from "@anthropic-ai/sdk";
import { revalidatePath } from "next/cache";
import { iaConfiguree, MODELE, rediger } from "@/lib/analyse/ia";
import { analysable, construireResume } from "@/lib/analyse/resume";
import { chargerStats } from "@/lib/stats/donnees";
import { getUtilisateur } from "@/lib/supabase/server";

export type EtatAnalyse = { message: string | null; erreur: boolean };

/** Plafond propre à l'appli, en plus du plafond mensuel réglé dans la Console Anthropic. */
const ANALYSES_PAR_24H = 5;
const INDISPONIBLE = "Analyse non disponible pour l'instant. Tes statistiques restent complètes ci-dessous.";

export async function analyser(): Promise<EtatAnalyse> {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return { message: "Connecte-toi pour lancer une analyse.", erreur: true };
  if (!iaConfiguree()) return { message: INDISPONIBLE, erreur: true };

  const stats = await chargerStats();
  if (!stats || !analysable(stats.epreuves)) {
    return { message: "Il faut au moins une épreuve avec 5 tentatives pour lancer une analyse.", erreur: true };
  }

  const depuis = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const [derniere, recentes] = await Promise.all([
    supabase.from("analyses").select("tentatives").order("created_at", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("analyses").select("id", { count: "exact", head: true }).gte("created_at", depuis),
  ]);
  if (derniere.data?.tentatives === stats.global.tentatives) {
    return { message: "Pas de nouvelle tentative depuis ta dernière analyse.", erreur: false };
  }
  if ((recentes.count ?? 0) >= ANALYSES_PAR_24H) {
    return { message: `Tu as atteint ${ANALYSES_PAR_24H} analyses en 24 heures. Réessaie plus tard.`, erreur: true };
  }

  const resume = construireResume(stats.epreuves, stats.aptitudes, stats.global, stats.indice);
  let resultat;
  try {
    resultat = await rediger(resume);
  } catch (e) {
    // Plafond de dépense atteint, clé invalide, service indisponible : on n'affiche jamais le détail technique.
    console.error("analyser", e instanceof Anthropic.APIError ? { status: e.status, type: e.type } : String(e));
    return { message: INDISPONIBLE, erreur: true };
  }
  if (!resultat.ok) {
    console.error("analyser : réponse écartée", resultat.raison);
    return { message: INDISPONIBLE, erreur: true };
  }

  const { error } = await supabase.from("analyses").insert({
    modele: MODELE,
    tentatives: stats.global.tentatives,
    resume,
    bilan: resultat.reponse.bilan,
    priorites: resultat.reponse.priorites,
  });
  if (error) {
    console.error("analyser : enregistrement", { code: error.code, message: error.message });
    return { message: INDISPONIBLE, erreur: true };
  }
  revalidatePath("/resultats");
  return { message: null, erreur: false };
}
