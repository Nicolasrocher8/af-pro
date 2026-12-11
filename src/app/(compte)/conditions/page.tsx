import type { Metadata } from "next";
import { Message } from "@/components/ui";

export const metadata: Metadata = { title: "Conditions d'utilisation" };

export default function Conditions() {
  return (
    <section className="flex flex-col gap-5">
      <h1 className="font-serif text-3xl font-medium">Conditions d&apos;utilisation</h1>
      <Message>
        Version provisoire. Les conditions complètes (abonnement, essai, résiliation) seront rédigées et relues avant
        l&apos;ouverture au public.
      </Message>
      <div className="flex flex-col gap-4 font-serif text-base leading-6">
        <p>
          AF Pro est un outil de préparation indépendant. Il n&apos;est ni affilié à Air France, ni approuvé par Air
          France, ni lié à Pilotest.
        </p>
        <p>
          L&apos;indice de préparation et les analyses sont des aides à l&apos;entraînement. Ce ne sont ni des
          prédictions ni des probabilités de réussite.
        </p>
      </div>
    </section>
  );
}
