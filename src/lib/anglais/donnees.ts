import "server-only";

import { getUtilisateur } from "@/lib/supabase/server";
import type { NiveauAnglais, Objectif } from "./test";

/** Dernier test de niveau et objectif du candidat connecté ; null s'il n'a jamais passé le test. */
export async function bilanAnglais(): Promise<{ niveau: NiveauAnglais; objectif: Objectif } | null> {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return null;
  const [test, profil] = await Promise.all([
    supabase.from("anglais_tests").select("niveau").order("fait_le", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("profiles").select("objectif_anglais").eq("id", user.id).maybeSingle(),
  ]);
  if (!test.data) return null;
  return { niveau: test.data.niveau as NiveauAnglais, objectif: (profil.data?.objectif_anglais ?? "B2") as Objectif };
}
