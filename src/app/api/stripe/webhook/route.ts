import type Stripe from "stripe";
import { stripe, stripeConfigure, synchroniserAbonnement } from "@/lib/stripe/serveur";

// Événements envoyés par Stripe. La signature est vérifiée avant toute lecture ; rien d'autre n'est cru.
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !stripeConfigure()) return Response.json({ erreur: "Stripe non configuré." }, { status: 503 });
  const signature = request.headers.get("stripe-signature");
  if (!signature) return Response.json({ erreur: "Signature absente." }, { status: 400 });

  let evenement: Stripe.Event;
  try {
    evenement = stripe().webhooks.constructEvent(await request.text(), signature, secret);
  } catch {
    return Response.json({ erreur: "Signature invalide." }, { status: 400 });
  }

  try {
    switch (evenement.type) {
      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted":
      case "customer.subscription.paused":
      case "customer.subscription.resumed":
        await synchroniserAbonnement(evenement.data.object.id);
        break;
      case "checkout.session.completed": {
        const s = evenement.data.object.subscription;
        if (s) await synchroniserAbonnement(typeof s === "string" ? s : s.id);
        break;
      }
    }
  } catch (e) {
    console.error("webhook Stripe", evenement.type, (e as Error).message);
    return Response.json({ erreur: "Traitement impossible." }, { status: 500 }); // Stripe réessaiera.
  }
  return Response.json({ recu: true });
}
