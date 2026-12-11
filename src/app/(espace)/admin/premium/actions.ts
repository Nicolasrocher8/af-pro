"use server";

import { revalidatePath } from "next/cache";
import { getUtilisateur } from "@/lib/supabase/server";

export type EtatOffre = { message?: string; erreur?: string };

export async function offrirPremium(_: EtatOffre, f: FormData): Promise<EtatOffre> {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return { erreur: "Connexion requise." };
  const email = String(f.get("email") ?? "").trim();
  const retirer = f.get("action") === "retirer";
  const jusquAu = String(f.get("jusqu_au") ?? "");
  if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 320) return { erreur: "Adresse e-mail invalide." };
  if (!retirer && !/^\d{4}-\d{2}-\d{2}$/.test(jusquAu)) return { erreur: "Choisis une date de fin." };
  const { data, error } = await supabase.rpc("offrir_premium", { p_email: email, p_jusqu_au: retirer ? null : jusquAu });
  if (error) {
    console.error("offrirPremium", { code: error.code, message: error.message });
    return { erreur: error.message.includes("un an") ? "La date doit être entre aujourd'hui et dans un an." : "Opération impossible." };
  }
  if (data !== true) return { erreur: "Aucun compte avec cette adresse." };
  revalidatePath("/admin/premium");
  return { message: retirer ? "Premium offert retiré." : "Premium offert enregistré." };
}
