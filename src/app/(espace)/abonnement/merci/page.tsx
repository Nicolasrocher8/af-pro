import type { Metadata } from "next";
import Link from "next/link";
import { Message } from "@/components/ui";
import { stripe, stripeConfigure, synchroniserAbonnement } from "@/lib/stripe/serveur";
import { getUtilisateur } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Abonnement" };
export const dynamic = "force-dynamic";

export default async function Merci({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const { session_id } = await searchParams;
  const { user } = await getUtilisateur();
  let ok = false;
  // Enregistre tout de suite ce que Stripe confirme, sans attendre son message (il arrive aussi, quelques secondes après).
  if (user && stripeConfigure() && session_id && /^cs_[A-Za-z0-9_]+$/.test(session_id)) {
    try {
      const session = await stripe().checkout.sessions.retrieve(session_id);
      const s = session.subscription;
      if (session.client_reference_id === user.id && s) {
        await synchroniserAbonnement(typeof s === "string" ? s : s.id);
        ok = true;
      }
    } catch (e) {
      console.error("merci", (e as Error).message);
    }
  }
  return (
    <section className="flex flex-col gap-4">
      <h1 className="font-serif text-3xl font-medium sm:text-4xl">Merci</h1>
      {ok ? (
        <p className="max-w-prose text-base leading-7">
          Ton abonnement est enregistré : tous les contenus Premium sont ouverts. Tu peux le gérer ou le résilier à tout
          moment depuis ton profil.
        </p>
      ) : (
        <Message>Ton paiement est en cours de confirmation par Stripe. Premium s&apos;ouvrira dans quelques instants.</Message>
      )}
      <Link href="/" className="self-start text-sm text-vert underline underline-offset-2">
        Retour au carnet
      </Link>
    </section>
  );
}
