"use server";

import { revalidatePath } from "next/cache";
import { getUtilisateur } from "@/lib/supabase/server";

/** Classe une épreuve Pilotest dans une aptitude (ou la déclasse). Réservé aux administrateurs par la base. */
export async function classerEpreuve(f: FormData) {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return;
  const epreuve = String(f.get("epreuve") ?? "");
  const aptitude = String(f.get("aptitude") ?? "");
  if (!epreuve || epreuve.length > 200 || (aptitude && !/^[a-z0-9-]{2,40}$/.test(aptitude))) return;
  const { error } = await supabase
    .from("epreuves")
    .update({ aptitude_id: aptitude || null })
    .eq("nom_pilotest", epreuve);
  if (error) console.error("classerEpreuve", { code: error.code, message: error.message });
  revalidatePath("/admin");
  revalidatePath("/resultats");
  revalidatePath("/");
}
