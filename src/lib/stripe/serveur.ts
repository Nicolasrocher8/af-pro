import "server-only";

import { createClient } from "@supabase/supabase-js";
import Stripe from "stripe";
import { supabaseUrl } from "@/lib/supabase/config";

// Clés saisies par Nicolas dans .env.local et chez l'hébergeur, jamais dans le code :
// STRIPE_SECRET_KEY (sk_test_…), STRIPE_WEBHOOK_SECRET (whsec_…), SUPABASE_SECRET_KEY (sb_secret_…).

/** Les deux offres, retrouvées chez Stripe par leur clé de recherche (créées par `npm run stripe:prix`). */
export const PRIX = { mensuel: "af-pro-mensuel", annuel: "af-pro-annuel" } as const;
export type Offre = keyof typeof PRIX;
export const ESSAI_JOURS = 7;

export const stripeConfigure = () => Boolean(process.env.STRIPE_SECRET_KEY);

let client: Stripe | null = null;
export function stripe() {
  const cle = process.env.STRIPE_SECRET_KEY;
  if (!cle) throw new Error("Stripe n'est pas configuré.");
  return (client ??= new Stripe(cle));
}

export type PrixAffiche = { id: string; montant: number; devise: string };

/** Prix actifs des deux offres, lus chez Stripe ; null si Stripe n'est pas configuré ou si les prix manquent. */
export async function prixAffiches(): Promise<Record<Offre, PrixAffiche> | null> {
  if (!stripeConfigure()) return null;
  try {
    const { data } = await stripe().prices.list({ lookup_keys: Object.values(PRIX), active: true, limit: 10 });
    const trouve = (offre: Offre) => data.find((p) => p.lookup_key === PRIX[offre]);
    const [m, a] = [trouve("mensuel"), trouve("annuel")];
    if (!m?.unit_amount || !a?.unit_amount) return null;
    return {
      mensuel: { id: m.id, montant: m.unit_amount, devise: m.currency },
      annuel: { id: a.id, montant: a.unit_amount, devise: a.currency },
    };
  } catch (e) {
    console.error("prixAffiches", (e as Error).message);
    return null;
  }
}

/** Client Supabase avec la clé secrète : seulement pour enregistrer ce que Stripe confirme. */
function supabaseServeur() {
  const cle = process.env.SUPABASE_SECRET_KEY;
  if (!supabaseUrl || !cle) throw new Error("Clé secrète Supabase absente.");
  return createClient(supabaseUrl, cle, { auth: { persistSession: false, autoRefreshToken: false } });
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/**
 * Relit l'abonnement chez Stripe (jamais le contenu d'un événement, qui peut arriver dans le désordre)
 * et enregistre son état dans MyCadet.
 */
export async function synchroniserAbonnement(abonnementId: string) {
  const sub = await stripe().subscriptions.retrieve(abonnementId);
  const clientId = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
  const db = supabaseServeur();
  let user = UUID.test(sub.metadata?.user_id ?? "") ? sub.metadata.user_id : null;
  if (!user) {
    const { data } = await db.rpc("compte_du_client_stripe", { p_client: clientId });
    user = typeof data === "string" ? data : null;
  }
  if (!user) {
    console.error("synchroniserAbonnement : compte introuvable", { abonnement: sub.id });
    return;
  }
  const element = sub.items.data[0];
  const cle = element?.price.lookup_key;
  const offre = cle === PRIX.annuel ? "annuel" : cle === PRIX.mensuel ? "mensuel" : null;
  const fin = element?.current_period_end ? new Date(element.current_period_end * 1000).toISOString() : null;
  const { error } = await db.rpc("enregistrer_abonnement_stripe", {
    p_user: user,
    p_client: clientId,
    p_abonnement: sub.id,
    p_statut: sub.status,
    p_offre: offre,
    p_fin: fin,
    p_resiliation: sub.cancel_at_period_end || Boolean(sub.cancel_at),
  });
  if (error) throw new Error(`enregistrer_abonnement_stripe : ${error.message}`);
}

/** Active définitivement l'offre familiale après validation du code dans l'action serveur. */
export async function accorderPremiumFamille(userId: string) {
  const { error } = await supabaseServeur().rpc("offrir_premium_famille", { p_user: userId });
  if (error) throw new Error(`offrir_premium_famille : ${error.message}`);
}

export const formaterPrix = (p: PrixAffiche) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: p.devise.toUpperCase() }).format(p.montant / 100);
