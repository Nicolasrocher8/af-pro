"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { textes } from "@/i18n";
import { getUtilisateur } from "@/lib/supabase/server";

const t = textes();

export type EtatProfil = { erreur?: string; info?: string };

const SITUATIONS = ["decouverte", "preparation", "en_selection"] as const;
const THEMES = ["systeme", "clair", "sombre"] as const;

export async function enregistrerProfil(_: EtatProfil, f: FormData): Promise<EtatProfil> {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return { erreur: t.comptes.nonConfigure };
  const prenom = String(f.get("prenom") ?? "").trim().slice(0, 60) || null;
  const situation = String(f.get("situation") ?? "");
  const theme = String(f.get("theme") ?? "systeme");
  const { error } = await supabase
    .from("profiles")
    .update({
      prenom,
      profil_candidat: (SITUATIONS as readonly string[]).includes(situation) ? situation : null,
      theme: (THEMES as readonly string[]).includes(theme) ? theme : "systeme",
    })
    .eq("id", user.id);
  if (error) {
    console.error("enregistrerProfil", { code: error.code, message: error.message, hint: error.hint });
    return { erreur: t.comptes.erreurGenerique };
  }
  revalidatePath("/", "layout");
  return { info: t.profil.enregistre };
}

export async function supprimerCompte(_: EtatProfil, f: FormData): Promise<EtatProfil> {
  if (String(f.get("confirmation") ?? "").trim() !== "SUPPRIMER") return { erreur: t.profil.suppressionRefusee };
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return { erreur: t.comptes.nonConfigure };
  const { error } = await supabase.rpc("supprimer_mon_compte");
  if (error) return { erreur: t.comptes.erreurGenerique };
  await supabase.auth.signOut();
  redirect("/connexion");
}
