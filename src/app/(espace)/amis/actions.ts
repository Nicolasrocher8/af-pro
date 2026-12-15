"use server";

import { revalidatePath } from "next/cache";
import { getUtilisateur } from "@/lib/supabase/server";

export type EtatActionAmis = { erreur?: string; info?: string };

export async function envoyerDemandeAmi(_: EtatActionAmis, f: FormData): Promise<EtatActionAmis> {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return { erreur: "Connecte-toi pour ajouter un ami." };
  const pseudo = String(f.get("pseudo") ?? "").trim().replace(/^@/, "").toLowerCase();
  if (!/^[a-z0-9_]{3,20}$/.test(pseudo)) return { erreur: "Saisis un pseudo de 3 à 20 lettres, chiffres ou _." };

  const { data, error } = await supabase.rpc("demander_ami", { p_pseudo: pseudo });
  if (error) {
    console.error("envoyerDemandeAmi", { code: error.code, message: error.message });
    return { erreur: "Le service d’amis n’est pas encore disponible. Réessaie plus tard." };
  }
  const messages: Record<string, EtatActionAmis> = {
    envoyee: { info: `Demande envoyée à @${pseudo}.` },
    deja_ami: { erreur: `@${pseudo} est déjà dans tes amis.` },
    en_attente: { info: `Ta demande à @${pseudo} est déjà en attente.` },
    demande_recue: { info: `@${pseudo} t’a déjà envoyé une demande : réponds dans les demandes reçues.` },
    introuvable: { erreur: "Pseudo introuvable." },
    pseudo_invalide: { erreur: "Ce pseudo n’a pas le bon format." },
    limite: { erreur: "Tu as déjà 10 demandes en attente. Attends une réponse avant d’en envoyer d’autres." },
  };
  revalidatePath("/");
  return messages[String(data)] ?? { erreur: "La demande n’a pas pu être envoyée." };
}

export async function repondreDemandeAmi(_: EtatActionAmis, f: FormData): Promise<EtatActionAmis> {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return { erreur: "Connecte-toi pour répondre à cette demande." };
  const id = String(f.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return { erreur: "Cette demande est invalide." };
  const accepter = String(f.get("decision") ?? "") === "accepter";
  const { data, error } = await supabase.rpc("repondre_ami", { p_demande_id: id, p_accepter: accepter });
  if (error) {
    console.error("repondreDemandeAmi", { code: error.code, message: error.message });
    return { erreur: "La demande n’a pas pu être mise à jour." };
  }
  if (data !== true) return { erreur: "Cette demande n’est plus disponible." };
  revalidatePath("/");
  return { info: accepter ? "Demande acceptée." : "Demande refusée." };
}

export async function retirerAmi(_: EtatActionAmis, f: FormData): Promise<EtatActionAmis> {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return { erreur: "Connecte-toi pour modifier tes amis." };
  const id = String(f.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return { erreur: "Cette relation est invalide." };
  const { data, error } = await supabase.rpc("retirer_ami", { p_relation_id: id });
  if (error) {
    console.error("retirerAmi", { code: error.code, message: error.message });
    return { erreur: "Cet ami n’a pas pu être retiré." };
  }
  if (data !== true) return { erreur: "Cette relation n’est plus disponible." };
  revalidatePath("/");
  return { info: "La relation a été retirée." };
}
