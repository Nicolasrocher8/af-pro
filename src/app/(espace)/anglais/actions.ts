"use server";

import { revalidatePath } from "next/cache";
import { corrigerTest, type NiveauAnglais } from "@/lib/anglais/test";
import { apresReponse, CARTES } from "@/lib/anglais/vocabulaire";
import { jourParis } from "@/lib/programme/programme";
import { getUtilisateur } from "@/lib/supabase/server";

export type ResultatTest =
  | { erreur: string }
  | { bonnes: number; total: number; niveau: NiveauAnglais; detail: { id: string; juste: boolean; bonne: number }[] };

export async function envoyerTest(_: ResultatTest | null, f: FormData): Promise<ResultatTest> {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return { erreur: "Connexion requise." };
  const reponses: Record<string, number> = {};
  for (const [k, v] of f.entries()) if (/^[a-c][12]-\d$/.test(k)) reponses[k] = Number(v);
  const r = corrigerTest(reponses);
  const { error } = await supabase.from("anglais_tests").insert({ bonnes: r.bonnes, total: r.total, niveau: r.niveau });
  if (error) {
    console.error("envoyerTest", { code: error.code, message: error.message });
    return { erreur: "Résultat non enregistré. Réessaie dans un instant." };
  }
  revalidatePath("/anglais");
  revalidatePath("/");
  return r;
}

export async function enregistrerObjectif(f: FormData) {
  const { supabase, user } = await getUtilisateur();
  const objectif = String(f.get("objectif") ?? "");
  if (!supabase || !user || !["B1", "B2", "C1"].includes(objectif)) return;
  const { error } = await supabase.from("profiles").update({ objectif_anglais: objectif }).eq("id", user.id);
  if (error) console.error("enregistrerObjectif", { code: error.code, message: error.message });
  revalidatePath("/anglais");
  revalidatePath("/");
}

/** Enregistre une réponse de révision ; la boîte est relue en base, jamais fournie par le navigateur. */
export async function reviser(carte: string, su: boolean): Promise<boolean> {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user || !CARTES.some((c) => c.id === carte)) return false;
  const { data } = await supabase.from("anglais_revisions").select("boite").eq("carte", carte).maybeSingle();
  const suite = apresReponse(data?.boite ?? null, su, jourParis(new Date()));
  const ligne = { carte, ...suite, revue_le: new Date().toISOString() };
  const { error } = data
    ? await supabase.from("anglais_revisions").update(ligne).eq("carte", carte)
    : await supabase.from("anglais_revisions").insert(ligne);
  if (error) console.error("reviser", { code: error.code, message: error.message });
  return !error;
}
