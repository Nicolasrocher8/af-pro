"use server";

import { getUtilisateur } from "@/lib/supabase/server";

export type EtatSignalement = { erreur?: string; info?: string };

/** Enregistre un petit intervalle de lecture active sur une fiche PSY2 visible. */
export async function enregistrerTempsPsy2(contenuId: string, secondes: number): Promise<void> {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user || !/^[0-9a-f-]{36}$/i.test(contenuId) || !Number.isInteger(secondes) || secondes < 15 || secondes > 45) return;
  const { error } = await supabase.rpc("enregistrer_temps_cours_psy2", { p_contenu: contenuId, p_secondes: secondes });
  if (error) console.error("enregistrerTempsPsy2", { code: error.code, message: error.message });
}

export async function signaler(_: EtatSignalement, f: FormData): Promise<EtatSignalement> {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return { erreur: "Connexion requise." };
  const contenu_id = String(f.get("contenu") ?? "");
  const message = String(f.get("message") ?? "").trim();
  if (!/^[0-9a-f-]{36}$/.test(contenu_id)) return { erreur: "Fiche introuvable." };
  if (message.length < 3 || message.length > 1000) return { erreur: "Décris l'erreur en 3 à 1 000 caractères." };
  const { error } = await supabase.from("signalements").insert({ contenu_id, message });
  if (error) {
    console.error("signaler", { code: error.code, message: error.message });
    return { erreur: error.message.includes("Limite") ? "Tu as atteint la limite de signalements pour aujourd'hui." : "Envoi impossible pour le moment." };
  }
  return { info: "Merci : ton signalement est transmis. La fiche sera revérifiée." };
}
