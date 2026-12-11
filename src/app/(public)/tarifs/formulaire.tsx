"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Bouton, Message } from "@/components/ui";
import { sAbonner, type EtatAbonnement } from "@/lib/stripe/actions";

export function FormulaireAbonnement({ mensuel, annuel, essaiJours }: { mensuel: string; annuel: string; essaiJours: number }) {
  const [etat, envoyer, enCours] = useActionState<EtatAbonnement, FormData>(sAbonner, {});
  return (
    <form action={envoyer} className="flex flex-col gap-4 rounded-lg border border-filet p-5">
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 font-serif text-xl font-medium">Choisir Premium</legend>
        <label className="flex min-h-11 items-center gap-3 rounded-lg border border-filet px-3 py-2">
          <input type="radio" name="offre" value="mensuel" defaultChecked className="size-5 accent-[var(--vert)]" />
          <span>Mensuel : {mensuel} par mois</span>
        </label>
        <label className="flex min-h-11 items-center gap-3 rounded-lg border border-filet px-3 py-2">
          <input type="radio" name="offre" value="annuel" className="size-5 accent-[var(--vert)]" />
          <span>Annuel : {annuel} par an</span>
        </label>
      </fieldset>
      <label className="flex items-start gap-3 text-sm leading-6">
        <input type="checkbox" name="accord" required className="mt-0.5 size-5 shrink-0 accent-[var(--vert)]" />
        <span>
          J&apos;ai lu les{" "}
          <Link href="/conditions-de-vente" className="text-vert underline underline-offset-2">
            conditions de vente
          </Link>{" "}
          et je demande l&apos;accès immédiat à Premium. Après {essaiJours} jours d&apos;essai (premier abonnement), mon
          abonnement est prélevé puis renouvelé automatiquement jusqu&apos;à ce que je le résilie.
        </span>
      </label>
      {etat.erreur ? <Message type="erreur">{etat.erreur}</Message> : null}
      <Bouton type="submit" disabled={enCours} className="self-start">
        Continuer vers le paiement
      </Bouton>
      <p className="text-xs text-doux">Tu seras redirigé vers Stripe, qui gère le paiement de façon sécurisée.</p>
    </form>
  );
}
