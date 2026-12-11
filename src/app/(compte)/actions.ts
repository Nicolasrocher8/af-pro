"use server";

import { redirect } from "next/navigation";
import { textes } from "@/i18n";
import { siteUrl } from "@/lib/supabase/config";
import { getSupabaseServer } from "@/lib/supabase/server";

const t = textes();

export type Etat = { erreur?: string; info?: string; email?: string };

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
  if (!emailValide(email)) return { erreur: t.comptes.erreurEmail, email };
  if (motDePasse.length < 8 || motDePasse.length > 72) return { erreur: t.comptes.erreurMotDePasse, email };
  const { error } = await supabase.auth.signUp({
    email,
    password: motDePasse,
    options: { emailRedirectTo: `${siteUrl}/auth/confirmer?suite=/` },
  });
  if (error) {
    // Supabase refuse les mots de passe trop faibles ou déjà divulgués : on relaie son explication.
    if (error.code === "weak_password") return { erreur: error.message, email };
    return { erreur: t.comptes.erreurGenerique, email };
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

export async function continuerAvecGoogle() {
  const supabase = await getSupabaseServer();
  if (!supabase) redirect("/connexion");
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${siteUrl}/auth/retour` },
  });
  if (error || !data.url) redirect("/connexion?erreur=google");
  redirect(data.url);
}

export async function seDeconnecter() {
  const supabase = await getSupabaseServer();
  await supabase?.auth.signOut();
  redirect("/connexion");
}
