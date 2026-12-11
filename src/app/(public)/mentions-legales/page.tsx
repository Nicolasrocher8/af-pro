import type { Metadata } from "next";
import { Brouillon } from "../brouillon";

export const metadata: Metadata = { title: "Mentions légales" };

export default function MentionsLegales() {
  return (
    <section className="flex flex-col gap-5">
      <h1 className="font-serif text-3xl font-medium">Mentions légales</h1>
      <Brouillon />
      <div className="flex max-w-prose flex-col gap-4 text-base leading-7">
        <h2 className="font-serif text-xl font-medium">Éditeur</h2>
        <p>
          AF Pro est édité par [nom et prénom de l&apos;éditeur, ou dénomination de l&apos;entreprise], [statut, par exemple
          entrepreneur individuel], [numéro SIREN ou SIRET], [adresse]. Directeur de la publication : [nom]. Contact :
          [adresse e-mail de contact].
        </p>
        <h2 className="font-serif text-xl font-medium">Hébergement</h2>
        <p>
          Site hébergé par Vercel Inc. [adresse à reprendre de la page juridique de Vercel], sur un serveur situé à Paris.
          Comptes et données hébergés par Supabase, dans l&apos;Union européenne. Paiements traités par Stripe.
        </p>
        <h2 className="font-serif text-xl font-medium">Indépendance</h2>
        <p>
          AF Pro est une application indépendante. Elle n&apos;est ni affiliée à Air France, ni approuvée par Air France,
          ni liée à Pilotest. Les noms cités le sont pour désigner les sélections et les outils dont parle l&apos;application.
        </p>
      </div>
    </section>
  );
}
