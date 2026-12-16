"use server";

import { redirect } from "next/navigation";
import { textes } from "@/i18n";
import { AVION_PREFERE_AUCUN, normaliserAvionPrefere } from "@/lib/profil/avions-ligne";
import { enregistrerSessionPsy0 } from "@/lib/programme/enregistrer-session-psy0";
import { trouverSessionPsy0 } from "@/lib/programme/sessions-psy0";
import { siteUrl } from "@/lib/supabase/config";
import { getSupabaseServer } from "@/lib/supabase/server";

const t = textes();

export type Etat = { erreur?: string; info?: string; email?: string; sessionPsy0?: string; avionPrefere?: string };

const emailValide = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && e.length <= 254;
const lire = (f: FormData, nom: string) => String(f.get(nom) ?? "").trim();

export async function seConnecter(_: Etat, f: FormData): Promise<Etat> {
  const supabase = await getSupabaseServer();
  if (!supabase) return { erreur: t.comptes.nonConfigure };
  const email = lire(f, "email").toLowerCase();
  const motDePasse = String(f.get("motDePasse") ?? "");
  if (!emailValide(email)) return { erreur: t.comptes.erreurEmail, email };
  const { error } = await supabase.auth.signInWithPassword({ email, password: motDePasse });
  if (error) return { erreur: t.comptes.erreurIdentifiants, email };
  redirect("/");
}

export async function creerCompte(_: Etat, f: FormData): Promise<Etat> {
  const supabase = await getSupabaseServer();
  if (!supabase) return { erreur: t.comptes.nonConfigure };
  const email = lire(f, "email").toLowerCase();
  const motDePasse = String(f.get("motDePasse") ?? "");
  const sessionPsy0 = lire(f, "sessionPsy0");
  const motivationPreparation = Number(lire(f, "motivationPreparation"));
  const avionSaisi = lire(f, "avionPrefere");
  const visibiliteProfil = lire(f, "visibiliteProfil") === "public" ? "public" : "prive";
  const avionPrefere = normaliserAvionPrefere(avionSaisi);
  const session = trouverSessionPsy0(sessionPsy0);
  if (!session) return { erreur: "Choisis la session PSY0 qui t'intéresse.", email, sessionPsy0, avionPrefere: avionSaisi };
  if (!Number.isInteger(motivationPreparation) || motivationPreparation < 0 || motivationPreparation > 100) return { erreur: "Choisis un niveau de motivation entre 0 et 100 %.", email, sessionPsy0, avionPrefere: avionSaisi };
  if (avionPrefere === undefined) return { erreur: "Choisis un avion de ligne préféré ou sélectionne l'option sans préférence.", email, sessionPsy0, avionPrefere: avionSaisi };
  if (!emailValide(email)) return { erreur: t.comptes.erreurEmail, email, sessionPsy0, avionPrefere: avionSaisi };
  if (motDePasse.length < 8 || motDePasse.length > 72) return { erreur: t.comptes.erreurMotDePasse, email, sessionPsy0, avionPrefere: avionSaisi };
  const { data, error } = await supabase.auth.signUp({
    email,
    password: motDePasse,
    options: {
      emailRedirectTo: `${siteUrl}/auth/confirmer?suite=/`,
      data: { session_psy0: session.date, motivation_preparation: motivationPreparation, avion_prefere: avionPrefere, visibilite_profil: visibiliteProfil },
    },
  });
  if (error) {
    // Supabase refuse les mots de passe trop faibles ou déjà divulgués : on relaie son explication.
    if (error.code === "weak_password") return { erreur: error.message, email, sessionPsy0, avionPrefere: avionSaisi };
    return { erreur: t.comptes.erreurGenerique, email, sessionPsy0, avionPrefere: avionSaisi };
  }
  if (data.session && data.user) {
    const enregistree = await enregistrerSessionPsy0(supabase, data.user.id, session.date);
    if (!enregistree) {
      return { erreur: "Le compte est créé, mais la session PSY0 n'a pas pu être enregistrée. Réessaie depuis Programme.", email, sessionPsy0 };
    }
    await supabase.from("profiles").update({ motivation_preparation: motivationPreparation, avion_prefere: avionPrefere, visibilite: visibiliteProfil }).eq("id", data.user.id);
  }
  // Même message qu'une adresse soit déjà inscrite ou non : on ne révèle pas qui a un compte.
  return { info: t.comptes.inscriptionEnvoyee };
}

export async function demanderNouveauMotDePasse(_: Etat, f: FormData): Promise<Etat> {
  const supabase = await getSupabaseServer();
  if (!supabase) return { erreur: t.comptes.nonConfigure };
  const email = lire(f, "email").toLowerCase();
  if (!emailValide(email)) return { erreur: t.comptes.erreurEmail, email };
  await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteUrl}/auth/confirmer?suite=/nouveau-mot-de-passe`,
  });
  return { info: t.comptes.oubliEnvoye };
}

export async function changerMotDePasse(_: Etat, f: FormData): Promise<Etat> {
  const supabase = await getSupabaseServer();
  if (!supabase) return { erreur: t.comptes.nonConfigure };
  const motDePasse = String(f.get("motDePasse") ?? "");
  if (motDePasse.length < 8 || motDePasse.length > 72) return { erreur: t.comptes.erreurMotDePasse };
  const { error } = await supabase.auth.updateUser({ password: motDePasse });
  if (error) return { erreur: error.code === "weak_password" || error.code === "same_password" ? error.message : t.comptes.erreurGenerique };
  redirect("/");
}

async function ouvrirGoogle(sessionDate?: string, motivation?: number, avionPrefere?: string | null, visibiliteProfil?: string) {
  const supabase = await getSupabaseServer();
  if (!supabase) redirect("/connexion");
  const retour = new URL(`${siteUrl}/auth/retour`);
  if (sessionDate) retour.searchParams.set("session_psy0", sessionDate);
  if (motivation !== undefined) retour.searchParams.set("motivation_preparation", String(motivation));
  if (avionPrefere !== undefined) retour.searchParams.set("avion_prefere", avionPrefere ?? AVION_PREFERE_AUCUN);
  if (visibiliteProfil === "public" || visibiliteProfil === "prive") retour.searchParams.set("visibilite_profil", visibiliteProfil);
  const redirectTo = retour.toString();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo },
  });
  if (error || !data.url) redirect("/connexion?erreur=google");
  redirect(data.url);
}

export async function continuerAvecGoogle(_: FormData) {
  await ouvrirGoogle();
}

export async function continuerAvecGoogleInscription(f: FormData) {
  const session = trouverSessionPsy0(lire(f, "sessionPsy0"));
  if (!session) redirect("/inscription?erreur=session");
  const motivation = Number(lire(f, "motivationPreparation"));
  if (!Number.isInteger(motivation) || motivation < 0 || motivation > 100) redirect("/inscription?erreur=motivation");
  const avionPrefere = normaliserAvionPrefere(lire(f, "avionPrefere"));
  if (avionPrefere === undefined) redirect("/inscription?erreur=avion");
  const visibiliteProfil = lire(f, "visibiliteProfil");
  if (visibiliteProfil !== "public" && visibiliteProfil !== "prive") redirect("/inscription?erreur=visibilite");
  await ouvrirGoogle(session.date, motivation, avionPrefere, visibiliteProfil);
}

export async function seDeconnecter() {
  const supabase = await getSupabaseServer();
  await supabase?.auth.signOut();
  redirect("/connexion");
}
