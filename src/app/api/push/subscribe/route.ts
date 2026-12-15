import { NextResponse } from "next/server";
import { getUtilisateur } from "@/lib/supabase/server";

export const runtime = "nodejs";

type SubscriptionBody = {
  endpoint?: unknown;
  keys?: { p256dh?: unknown; auth?: unknown };
};

function valider(body: SubscriptionBody) {
  const endpoint = typeof body.endpoint === "string" ? body.endpoint : "";
  const p256dh = typeof body.keys?.p256dh === "string" ? body.keys.p256dh : "";
  const auth = typeof body.keys?.auth === "string" ? body.keys.auth : "";
  try {
    if (new URL(endpoint).protocol !== "https:") return null;
  } catch {
    return null;
  }
  if (endpoint.length > 2048 || p256dh.length < 40 || p256dh.length > 200 || auth.length < 16 || auth.length > 100) return null;
  return { endpoint, p256dh, auth };
}

export async function POST(request: Request) {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return NextResponse.json({ erreur: "Connecte-toi pour activer les rappels." }, { status: 401 });
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > 8192) return NextResponse.json({ erreur: "Abonnement invalide." }, { status: 413 });

  let body: SubscriptionBody;
  try {
    body = await request.json() as SubscriptionBody;
  } catch {
    return NextResponse.json({ erreur: "Abonnement invalide." }, { status: 400 });
  }
  const subscription = valider(body);
  if (!subscription) return NextResponse.json({ erreur: "Abonnement invalide." }, { status: 400 });

  const { error } = await supabase.rpc("enregistrer_abonnement_push", {
    p_endpoint: subscription.endpoint,
    p_p256dh: subscription.p256dh,
    p_auth: subscription.auth,
  });
  if (error) {
    console.error("enregistrer_abonnement_push", { code: error.code });
    return NextResponse.json({ erreur: "Les rappels n’ont pas pu être activés." }, { status: 500 });
  }
  return NextResponse.json({ actif: true });
}

export async function DELETE(request: Request) {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return NextResponse.json({ erreur: "Connecte-toi pour modifier les rappels." }, { status: 401 });

  let body: { endpoint?: unknown };
  try {
    body = await request.json() as { endpoint?: unknown };
  } catch {
    return NextResponse.json({ erreur: "Abonnement invalide." }, { status: 400 });
  }
  const endpoint = typeof body.endpoint === "string" ? body.endpoint : "";
  if (endpoint.length > 2048 || !endpoint.startsWith("https://")) return NextResponse.json({ erreur: "Abonnement invalide." }, { status: 400 });

  const { error } = await supabase.rpc("supprimer_abonnement_push", { p_endpoint: endpoint });
  if (error) {
    console.error("supprimer_abonnement_push", { code: error.code });
    return NextResponse.json({ erreur: "Les rappels n’ont pas pu être désactivés." }, { status: 500 });
  }
  return NextResponse.json({ actif: false });
}
