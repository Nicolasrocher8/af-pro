import "server-only";

import { getUtilisateur } from "@/lib/supabase/server";

/** Accès aux contenus Premium : abonné (ou Premium offert), ou administrateur pour la relecture. */
export async function accesPremium() {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return false;
  const { data } = await supabase.rpc("acces_premium");
  return data === true;
}

export type Abonnement = {
  statut: string | null;
  offre: "mensuel" | "annuel" | null;
  fin_periode: string | null;
  resiliation_prevue: boolean;
  offert_jusqu_au: string | null;
  stripe_client: string | null;
};

/** Abonnement du candidat connecté (null s'il n'en a jamais eu) et accès Premium réel (sans le statut d'administrateur). */
export async function monAbonnement() {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return { abonnement: null, premium: false };
  const [a, p] = await Promise.all([
    supabase
      .from("abonnements")
      .select("statut, offre, fin_periode, resiliation_prevue, offert_jusqu_au, stripe_client")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase.rpc("est_premium"),
  ]);
  return { abonnement: (a.data as Abonnement | null) ?? null, premium: p.data === true };
}
