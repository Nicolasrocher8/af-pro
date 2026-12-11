// Adresse et clé publique du projet Supabase, saisies dans .env.local et chez l'hébergeur, jamais dans le code.
// La clé « publishable » est faite pour le navigateur : la sécurité repose sur les règles RLS de la base.
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
export const supabaseConfigured = Boolean(supabaseUrl && supabaseKey);

/** Adresse publique du site, pour les liens des e-mails. */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
