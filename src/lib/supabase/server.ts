import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { cache } from "react";
import { supabaseConfigured, supabaseKey, supabaseUrl } from "./config";

/** Client Supabase côté serveur, lié aux cookies de la requête. Null si Supabase n'est pas configuré. */
export async function getSupabaseServer() {
  if (!supabaseConfigured) return null;
  const cookieStore = await cookies();
  return createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Appelé depuis un composant serveur : le proxy rafraîchit déjà la session.
        }
      },
    },
  });
}

export type Utilisateur = { id: string; email: string | undefined };

/**
 * Utilisateur connecté, ou null. Le jeton de session est vérifié par sa signature (getClaims), sans aller-retour
 * vers Supabase Auth à chaque page, et une seule fois par requête (cache). La base revérifie ce même jeton (RLS).
 */
export const getUtilisateur = cache(async () => {
  const supabase = await getSupabaseServer();
  if (!supabase) return { supabase: null, user: null };
  const { data } = await supabase.auth.getClaims();
  const c = data?.claims;
  const user: Utilisateur | null = c?.sub ? { id: c.sub, email: typeof c.email === "string" ? c.email : undefined } : null;
  return { supabase, user };
});

/** Utilisateur complet, redemandé à Supabase Auth : pour les opérations sensibles (export, paiement). */
export async function getUtilisateurVerifie() {
  const supabase = await getSupabaseServer();
  if (!supabase) return { supabase: null, user: null };
  const { data } = await supabase.auth.getUser();
  return { supabase, user: data.user };
}
