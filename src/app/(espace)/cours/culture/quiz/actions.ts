"use server";

import { getUtilisateur } from "@/lib/supabase/server";

export type Correction = { correcte: boolean; bonne: number; explication: string } | { erreur: string };

export async function repondre(questionId: string, choix: number): Promise<Correction> {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return { erreur: "Connexion requise." };
  if (!/^[0-9a-f-]{36}$/.test(questionId) || !Number.isInteger(choix)) return { erreur: "Réponse invalide." };
  const { data, error } = await supabase.rpc("repondre_quiz", { p_question: questionId, p_choix: choix });
  if (error) {
    console.error("repondre_quiz", { code: error.code, message: error.message });
    return { erreur: error.message.includes("Limite") ? "Tu as atteint la limite de réponses pour aujourd'hui." : "Réponse non enregistrée. Réessaie." };
  }
  return data as Correction;
}
