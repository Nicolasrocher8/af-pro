// Adresse et clé publique du projet Supabase, saisies dans .env.local et chez l'hébergeur, jamais dans le code.
// La clé « publishable » est faite pour le navigateur : la sécurité repose sur les règles RLS de la base.
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
export const supabaseConfigured = Boolean(supabaseUrl && supabaseKey);

/**
 * Adresse publique du site, pour les liens des e-mails : NEXT_PUBLIC_SITE_URL si elle est fournie,
 * sinon l'adresse de production que Vercel expose d'office, sinon l'appli locale.
 */
const vercel = process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL;
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || (vercel ? `https://${vercel}` : "http://localhost:3100")
).replace(/\/$/, "");
