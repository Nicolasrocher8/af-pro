import "server-only";

import { getUtilisateur } from "@/lib/supabase/server";
import type { NiveauAnglais, Objectif } from "./test";

/** Dernier test du candidat connecté, avec une cible B2 fixe ; null s'il n'a jamais passé le test. */
export async function bilanAnglais(): Promise<{ niveau: NiveauAnglais; objectif: Objectif } | null> {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return null;
  const test = await supabase.from("anglais_tests").select("niveau").order("fait_le", { ascending: false }).limit(1).maybeSingle();
  if (!test.data) return null;
  return { niveau: test.data.niveau as NiveauAnglais, objectif: "B2" as Objectif };
}
