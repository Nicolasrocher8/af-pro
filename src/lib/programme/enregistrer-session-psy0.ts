import type { SupabaseClient } from "@supabase/supabase-js";
import { depuisChampParis } from "./echeances";
import { trouverSessionPsy0 } from "./sessions-psy0";

/** Enregistre le compte à rebours choisi lors d'une inscription si le compte n'a pas déjà une date PSY0. */
export async function enregistrerSessionPsy0(supabase: SupabaseClient, userId: string, date: string) {
  const session = trouverSessionPsy0(date);
  if (!session) return false;

  const { data: existante, error: erreurLecture } = await supabase
    .from("echeances")
    .select("id")
    .eq("user_id", userId)
    .eq("etape", "psy0")
    .limit(1)
    .maybeSingle();
  if (erreurLecture) return false;
  if (existante) return true;

  const dateCible = depuisChampParis(`${session.date}T12:00`);
  if (!dateCible) return false;
  const { error } = await supabase.from("echeances").insert({
    user_id: userId,
    etape: "psy0",
    libelle: `Session PSY0 visée · ${session.libelle}`,
    date_cible: dateCible,
    nature: "personnelle",
  });
  return !error;
}
