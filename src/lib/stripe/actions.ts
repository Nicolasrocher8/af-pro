"use server";

import { redirect } from "next/navigation";
import { monAbonnement } from "@/lib/premium/donnees";
import { siteUrl } from "@/lib/supabase/config";
import { getUtilisateurVerifie } from "@/lib/supabase/server";
import { ESSAI_JOURS, PRIX, prixAffiches, stripe, stripeConfigure, type Offre } from "./serveur";

export type EtatAbonnement = { erreur?: string };

const EN_COURS = ["trialing", "active", "past_due", "unpaid", "incomplete", "paused"];

/** Ouvre la page de paiement de Stripe pour l'offre choisie. */
export async function sAbonner(_: EtatAbonnement, f: FormData): Promise<EtatAbonnement> {
  const { supabase, user } = await getUtilisateurVerifie();
  if (!supabase || !user?.email) redirect("/inscription");
  const offre = String(f.get("offre") ?? "") as Offre;
  if (!(offre in PRIX)) return { erreur: "Choisis une offre." };
  if (f.get("accord") !== "on") {
    return { erreur: "Coche la case pour accepter les conditions de vente et demander l'accès immédiat." };
  }
  if (!stripeConfigure()) return { erreur: "Les abonnements ne sont pas encore ouverts." };
  const prix = await prixAffiches();
  if (!prix) return { erreur: "Les offres sont momentanément indisponibles. Réessaie plus tard." };

  const { abonnement } = await monAbonnement();
  if (abonnement?.statut && EN_COURS.includes(abonnement.statut)) {
    return { erreur: "Tu as déjà un abonnement : gère-le depuis ton profil." };
  }
  const dejaEssaye = Boolean(abonnement?.stripe_client);

  let url: string | null = null;
  try {
    const session = await stripe().checkout.sessions.create({
      mode: "subscription",
      line_items: [{ price: prix[offre].id, quantity: 1 }],
      ...(abonnement?.stripe_client ? { customer: abonnement.stripe_client } : { customer_email: user.email }),
      client_reference_id: user.id,
      metadata: { user_id: user.id },
      subscription_data: {
        metadata: { user_id: user.id },
        ...(dejaEssaye ? {} : { trial_period_days: ESSAI_JOURS }),
      },
      locale: "fr",
      success_url: `${siteUrl}/abonnement/merci?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/tarifs`,
    });
    url = session.url;
  } catch (e) {
    console.error("sAbonner", (e as Error).message);
  }
  if (!url) return { erreur: "La page de paiement n'a pas pu s'ouvrir. Réessaie dans un instant." };
  redirect(url);
}

/** Portail Stripe : résilier, changer de carte ou d'offre, voir les factures. */
export async function gererAbonnement() {
  const { abonnement } = await monAbonnement();
  if (!abonnement?.stripe_client || !stripeConfigure()) redirect("/tarifs");
  let url: string | null = null;
  try {
    const portail = await stripe().billingPortal.sessions.create({
      customer: abonnement.stripe_client,
      return_url: `${siteUrl}/profil`,
      locale: "fr",
    });
    url = portail.url;
  } catch (e) {
    console.error("gererAbonnement", (e as Error).message);
  }
  redirect(url ?? "/profil?portail=indisponible");
}
