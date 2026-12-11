"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { validerFiche } from "@/lib/contenus/fiche";
import { getUtilisateur } from "@/lib/supabase/server";

export type EtatFiche = { erreur?: string };

async function clientAdmin() {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return null;
  const { data } = await supabase.rpc("est_admin");
  return data === true ? supabase : null;
}

export async function enregistrerFiche(_: EtatFiche, f: FormData): Promise<EtatFiche> {
  const supabase = await clientAdmin();
  if (!supabase) return { erreur: "Réservé aux administrateurs." };
  const champs = Object.fromEntries([...f.entries()].map(([k, v]) => [k, String(v)]));
  const v = validerFiche(champs);
  if (!v.ok) return { erreur: v.erreur };
  const id = champs.id ?? "";
  const { error } = id
    ? await supabase.from("contenus").update(v.valeur).eq("id", id)
    : await supabase.from("contenus").insert(v.valeur);
  if (error) {
    console.error("enregistrerFiche", { code: error.code, message: error.message });
    return { erreur: error.code === "23505" ? "Cette adresse de fiche existe déjà." : "Enregistrement impossible." };
  }
  revalidatePath("/cours", "layout");
  revalidatePath("/admin/contenus");
  redirect(`/cours/fiche/${v.valeur.slug}`);
}

export async function marquerTraite(f: FormData) {
  const supabase = await clientAdmin();
  const id = Number(f.get("id"));
  if (!supabase || !Number.isInteger(id)) return;
  const { error } = await supabase.from("signalements").update({ traite: true }).eq("id", id);
  if (error) console.error("marquerTraite", { code: error.code, message: error.message });
  revalidatePath("/admin/contenus");
}
