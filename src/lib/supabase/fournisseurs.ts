import "server-only";

import { supabaseConfigured, supabaseKey, supabaseUrl } from "./config";

/**
 * Connexions externes réellement activées dans Supabase (Authentication › Providers).
 * Un bouton n'est affiché que si le fournisseur est activé : rien n'est simulé.
 */
export async function fournisseursActifs(): Promise<{ google: boolean; apple: boolean }> {
  if (!supabaseConfigured) return { google: false, apple: false };
  try {
    const r = await fetch(`${supabaseUrl}/auth/v1/settings`, {
      headers: { apikey: supabaseKey },
      next: { revalidate: 300 },
    });
    if (!r.ok) return { google: false, apple: false };
    const d = (await r.json()) as { external?: Record<string, boolean> };
    return { google: Boolean(d.external?.google), apple: Boolean(d.external?.apple) };
  } catch {
    return { google: false, apple: false };
  }
}
