"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { timingSafeEqual } from "node:crypto";
import { textes } from "@/i18n";
import { normaliserAvionPrefere } from "@/lib/profil/avions-ligne";
import { getUtilisateur, getUtilisateurVerifie } from "@/lib/supabase/server";
import { monAbonnement } from "@/lib/premium/donnees";
import { accorderPremiumFamille, stripe, stripeConfigure } from "@/lib/stripe/serveur";

const t = textes();

export type EtatProfil = { erreur?: string; info?: string };

const SITUATIONS = ["decouverte", "preparation", "en_selection"] as const;
const ABONNEMENTS_EN_COURS = ["trialing", "active", "past_due", "unpaid", "incomplete", "paused"];

export async function enregistrerPseudo(_: EtatProfil, f: FormData): Promise<EtatProfil> {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return { erreur: t.comptes.nonConfigure };
  const pseudo = String(f.get("pseudo") ?? "").trim().toLowerCase();
  if (!/^[a-z0-9_]{3,20}$/.test(pseudo)) {
    return { erreur: "Choisis un pseudo de 3 à 20 caractères : lettres, chiffres et _ uniquement." };
  }
  if (["afpro", "admin", "support", "airfrance", "pilotest"].includes(pseudo)) {
    return { erreur: "Ce pseudo est réservé." };
  }
  const { error } = await supabase.from("profiles").update({ pseudo }).eq("id", user.id);
  if (error?.code === "23505") return { erreur: "Ce pseudo est déjà utilisé. Essaie-en un autre." };
  if (error?.code === "23514") return { erreur: "Ce pseudo n’est pas autorisé." };
  if (error) {
    console.error("enregistrerPseudo", { code: error.code, message: error.message });
    return { erreur: t.comptes.erreurGenerique };
  }
  revalidatePath("/");
  revalidatePath("/profil");
  return { info: `Ton pseudo @${pseudo} est enregistré.` };
}

export async function enregistrerVisibilite(_: EtatProfil, f: FormData): Promise<EtatProfil> {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return { erreur: t.comptes.nonConfigure };
  const visibilite = String(f.get("visibilite") ?? "");
  if (visibilite !== "prive" && visibilite !== "public") return { erreur: "Choisis privé ou public." };
  const { error } = await supabase.from("profiles").update({ visibilite }).eq("id", user.id);
  if (error) {
    console.error("enregistrerVisibilite", { code: error.code, message: error.message });
    return { erreur: t.comptes.erreurGenerique };
  }
  revalidatePath("/");
  revalidatePath("/profil");
  revalidatePath("/communaute");
  return { info: visibilite === "public" ? "Ton profil est maintenant visible par les membres connectés." : "Ton profil est maintenant privé. Un lien de photo déjà créé peut rester valide jusqu’à 10 minutes." };
}

export async function enregistrerProfil(_: EtatProfil, f: FormData): Promise<EtatProfil> {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return { erreur: t.comptes.nonConfigure };
  const prenom = String(f.get("prenom") ?? "").trim().slice(0, 60) || null;
  const situation = String(f.get("situation") ?? "");
  const { error } = await supabase
    .from("profiles")
    .update({
      prenom,
      profil_candidat: (SITUATIONS as readonly string[]).includes(situation) ? situation : null,
    })
    .eq("id", user.id);
  if (error) {
    console.error("enregistrerProfil", { code: error.code, message: error.message, hint: error.hint });
    return { erreur: t.comptes.erreurGenerique };
  }
  revalidatePath("/", "layout");
  return { info: t.profil.enregistre };
}

export async function enregistrerAvionPrefere(_: EtatProfil, f: FormData): Promise<EtatProfil> {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return { erreur: t.comptes.nonConfigure };
  const avionPrefere = normaliserAvionPrefere(String(f.get("avionPrefere") ?? ""));
  if (avionPrefere === undefined) return { erreur: "Choisis un avion de ligne ou l’option sans préférence." };
  const { error } = await supabase.from("profiles").update({ avion_prefere: avionPrefere }).eq("id", user.id);
  if (error) {
    console.error("enregistrerAvionPrefere", { code: error.code, message: error.message });
    return { erreur: t.comptes.erreurGenerique };
  }
  revalidatePath("/profil");
  return { info: "Ton avion préféré est enregistré." };
}

/** Enregistre l'avatar du profil ou l'emoji pilote choisi. */
export async function enregistrerAvatar(_: EtatProfil, f: FormData): Promise<EtatProfil> {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return { erreur: t.comptes.nonConfigure };
  const piloteSaisi = String(f.get("avatar_pilote") ?? "femme");
  const pilote = piloteSaisi === "homme" ? "homme" : "femme";
  const teintsAutorises = ["defaut", "clair", "clair_moyen", "moyen", "fonce_moyen", "fonce"] as const;
  const teintSaisi = String(f.get("avatar_pilote_teint") ?? "defaut");
  const teint = teintsAutorises.find((choix) => choix === teintSaisi) ?? "defaut";
  const mode = String(f.get("avatar_mode") ?? "pilote");
  let avatarPath: string | null = null;

  if (mode === "photo") {
    const { data: profil } = await supabase.from("profiles").select("avatar_path").eq("id", user.id).maybeSingle();
    avatarPath = profil?.avatar_path ?? null;
    const photo = f.get("photo");
    if (photo instanceof File && photo.size > 0) {
      const types = ["image/jpeg", "image/png", "image/webp"];
      if (!types.includes(photo.type) || photo.size > 4 * 1024 * 1024) {
        return { erreur: "Choisis une image JPEG, PNG ou WebP de 4 Mo maximum." };
      }
      const chemin = `${user.id}/avatar`;
      const { error: uploadError } = await supabase.storage.from("avatars").upload(chemin, photo, {
        upsert: true,
        contentType: photo.type,
        cacheControl: "0",
      });
      if (uploadError) {
        console.error("enregistrerAvatar: upload", uploadError.message);
        return { erreur: t.comptes.erreurGenerique };
      }
      avatarPath = chemin;
    }
    if (!avatarPath) return { erreur: "Sélectionne une photo avant d’enregistrer." };
  }

  const { error } = await supabase.from("profiles").update({ avatar_path: avatarPath, avatar_pilote: pilote, avatar_pilote_teint: teint }).eq("id", user.id);
  if (error) {
    console.error("enregistrerAvatar", { code: error.code, message: error.message });
    return { erreur: t.comptes.erreurGenerique };
  }
  revalidatePath("/profil");
  revalidatePath("/", "layout");
  return { info: "Avatar enregistré." };
}

/** Active Premium familial sans créer de souscription Stripe. Le code reste uniquement côté serveur. */
export async function appliquerCodeFamille(_: EtatProfil, f: FormData): Promise<EtatProfil> {
  const { user } = await getUtilisateurVerifie();
  if (!user) return { erreur: "Connecte-toi pour utiliser ce code." };

  const codeConfigure = (process.env.CODE_PROMO_FAMILLE ?? "").trim().toUpperCase();
  const codeSaisi = String(f.get("code") ?? "").trim().toUpperCase();
  if (!/^[A-Z0-9-]{16,64}$/.test(codeConfigure)) {
    return { erreur: "Le code familial n'est pas encore configuré." };
  }
  const attendu = Buffer.from(codeConfigure, "utf8");
  const recu = Buffer.from(codeSaisi, "utf8");
  if (attendu.length !== recu.length || !timingSafeEqual(attendu, recu)) {
    return { erreur: "Ce code promo n'est pas valide." };
  }

  const { abonnement } = await monAbonnement();
  if (abonnement?.statut && ABONNEMENTS_EN_COURS.includes(abonnement.statut)) {
    return { erreur: "Un abonnement est en cours sur ce compte. Résilie-le depuis ton profil et attends sa fin avant d'utiliser le code familial, pour éviter tout prélèvement." };
  }
  try {
    await accorderPremiumFamille(user.id);
  } catch (e) {
    console.error("appliquerCodeFamille", (e as Error).message);
    return { erreur: t.comptes.erreurGenerique };
  }
  revalidatePath("/", "layout");
  revalidatePath("/profil");
  return { info: "Code accepté : Premium est maintenant offert sur ce compte." };
}

export async function supprimerCompte(_: EtatProfil, f: FormData): Promise<EtatProfil> {
  if (String(f.get("confirmation") ?? "").trim() !== "SUPPRIMER") return { erreur: t.profil.suppressionRefusee };
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return { erreur: t.comptes.nonConfigure };
  // Un abonnement en cours est arrêté chez Stripe avant la suppression, pour qu'aucun prélèvement ne continue.
  const { data: profil } = await supabase.from("profiles").select("avatar_path").eq("id", user.id).maybeSingle();
  const { data: a } = await supabase.from("abonnements").select("stripe_abonnement, statut").eq("user_id", user.id).maybeSingle();
  if (a?.stripe_abonnement && a.statut !== "canceled" && a.statut !== "incomplete_expired") {
    if (!stripeConfigure()) return { erreur: "Résilie d'abord ton abonnement, puis supprime ton compte." };
    try {
      await stripe().subscriptions.cancel(a.stripe_abonnement);
    } catch (e) {
      const code = (e as { code?: string }).code;
      if (code !== "resource_missing") {
        console.error("supprimerCompte : résiliation", (e as Error).message);
        return { erreur: "L'abonnement n'a pas pu être résilié. Réessaie, ou résilie-le depuis « Gérer mon abonnement »." };
      }
    }
  }
  if (profil?.avatar_path) {
    const { error } = await supabase.storage.from("avatars").remove([profil.avatar_path]);
    if (error) {
      console.error("supprimerCompte : avatar", error.message);
      return { erreur: "La photo de profil n’a pas pu être supprimée. Réessaie avant de supprimer ton compte." };
    }
  }
  const { error } = await supabase.rpc("supprimer_mon_compte");
  if (error) return { erreur: t.comptes.erreurGenerique };
  await supabase.auth.signOut();
  redirect("/connexion");
}
