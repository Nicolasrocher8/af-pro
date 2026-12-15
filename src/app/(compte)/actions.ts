"use server";

import { redirect } from "next/navigation";
import { textes } from "@/i18n";
import { enregistrerSessionPsy0 } from "@/lib/programme/enregistrer-session-psy0";
import { trouverSessionPsy0 } from "@/lib/programme/sessions-psy0";
import { siteUrl } from "@/lib/supabase/config";
import { getSupabaseServer } from "@/lib/supabase/server";

const t = textes();

export type Etat = { erreur?: string; info?: string; email?: string; sessionPsy0?: string };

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
  const session = trouverSessionPsy0(sessionPsy0);
  if (!session) return { erreur: "Choisis la session PSY0 qui t'intéresse.", email, sessionPsy0 };
  if (!Number.isInteger(motivationPreparation) || motivationPreparation < 0 || motivationPreparation > 100) return { erreur: "Choisis un niveau de motivation entre 0 et 100 %.", email, sessionPsy0 };
  if (!emailValide(email)) return { erreur: t.comptes.erreurEmail, email, sessionPsy0 };
  if (motDePasse.length < 8 || motDePasse.length > 72) return { erreur: t.comptes.erreurMotDePasse, email, sessionPsy0 };
  const { data, error } = await supabase.auth.signUp({
    email,
    password: motDePasse,
    options: {
      emailRedirectTo: `${siteUrl}/auth/confirmer?suite=/`,
      data: { session_psy0: session.date, motivation_preparation: motivationPreparation },
    },
  });
  if (error) {
    // Supabase refuse les mots de passe trop faibles ou déjà divulgués : on relaie son explication.
    if (error.code === "weak_password") return { erreur: error.message, email, sessionPsy0 };
    return { erreur: t.comptes.erreurGenerique, email, sessionPsy0 };
  }
  if (data.session && data.user) {
    const enregistree = await enregistrerSessionPsy0(supabase, data.user.id, session.date);
    if (!enregistree) {
      return { erreur: "Le compte est créé, mais la session PSY0 n'a pas pu être enregistrée. Réessaie depuis Programme.", email, sessionPsy0 };
    }
    await supabase.from("profiles").update({ motivation_preparation: motivationPreparation }).eq("id", data.user.id);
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

async function ouvrirGoogle(sessionDate?: string, motivation?: number) {
  const supabase = await getSupabaseServer();
  if (!supabase) redirect("/connexion");
  const redirectTo = sessionDate
    ? `${siteUrl}/auth/retour?session_psy0=${encodeURIComponent(sessionDate)}&motivation_preparation=${motivation}`
    : `${siteUrl}/auth/retour`;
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
  await ouvrirGoogle(session.date, motivation);
}

export async function seDeconnecter() {
  const supabase = await getSupabaseServer();
  await supabase?.auth.signOut();
  redirect("/connexion");
}
