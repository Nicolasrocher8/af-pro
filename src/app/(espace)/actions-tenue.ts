"use server";

import { getUtilisateur } from "@/lib/supabase/server";
import { TENUES } from "@/lib/avatar/tenue";

/** Enregistre la tenue du personnage pilote dans le profil de la personne connectée. */
export async function enregistrerTenue(tenue: string): Promise<{ ok: boolean }> {
  const choix = TENUES.find((t) => t === tenue);
  if (!choix) return { ok: false };
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return { ok: false };
  const { error } = await supabase.from("profiles").update({ avatar_pilote_tenue: choix }).eq("id", user.id);
  if (error) {
    console.error("enregistrerTenue", { code: error.code, message: error.message });
    return { ok: false };
  }
  return { ok: true };
}
