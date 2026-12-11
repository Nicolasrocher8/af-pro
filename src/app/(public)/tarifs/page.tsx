import type { Metadata } from "next";
import Link from "next/link";
import { monAbonnement } from "@/lib/premium/donnees";
import { ESSAI_JOURS, formaterPrix, prixAffiches } from "@/lib/stripe/serveur";
import { getUtilisateur } from "@/lib/supabase/server";
import { FormulaireAbonnement } from "./formulaire";

export const metadata: Metadata = { title: "Tarifs" };
export const dynamic = "force-dynamic";

const GRATUIT = [
  "Import de tes exports Pilotest et historique complet",
  "Résultats par épreuve et par aptitude",
  "Indice de préparation et analyse de tes résultats",
  "Programme de la semaine et échéances",
  "Fiches officielles : conditions, déroulé de PSY0, PSY1 et PSY2",
  "Test de niveau d'anglais",
  "Deux fiches de culture aéronautique et leur quiz",
];
const PREMIUM = [
  "Tout ce qui est gratuit",
  "Fiches de méthode par aptitude, entretien, stress",
  "Toute la culture aéronautique et le quiz complet",
  "Vocabulaire de l'aviation en révisions espacées",
  "Compréhension et expression orales en anglais",
];

export default async function Tarifs() {
  const [{ user }, prix, { premium }] = await Promise.all([getUtilisateur(), prixAffiches(), monAbonnement()]);
  return (
    <>
      <header className="flex flex-col gap-3">
        <h1 className="font-serif text-4xl font-medium leading-tight">Tarifs</h1>
        <p className="max-w-prose text-base leading-7">
          Ton suivi reste gratuit. Premium ouvre tous les cours, toute la culture aéronautique et tout l&apos;anglais.
          Résiliable à tout moment depuis ton profil.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <section className="flex flex-col gap-3 rounded-lg border border-filet p-5">
          <h2 className="font-serif text-2xl font-medium">Gratuit</h2>
          <p className="font-serif text-3xl">0 €</p>
          <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm leading-6">
            {GRATUIT.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </section>
        <section className="flex flex-col gap-3 rounded-lg border border-encre bg-carte p-5">
          <h2 className="font-serif text-2xl font-medium">Premium</h2>
          {prix ? (
            <p className="flex flex-col gap-0.5">
              <span className="font-serif text-3xl">{formaterPrix(prix.mensuel)} par mois</span>
              <span className="text-sm text-doux">ou {formaterPrix(prix.annuel)} par an</span>
            </p>
          ) : (
            <p className="text-sm text-doux">Les abonnements ouvriront bientôt.</p>
          )}
          <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm leading-6">
            {PREMIUM.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </section>
      </div>

      {prix ? (
        premium ? (
          <p className="text-base">
            Tu as déjà Premium.{" "}
            <Link href="/profil" className="text-vert underline underline-offset-2">
              Gérer mon abonnement
            </Link>
          </p>
        ) : user ? (
          <FormulaireAbonnement
            mensuel={formaterPrix(prix.mensuel)}
            annuel={formaterPrix(prix.annuel)}
            essaiJours={ESSAI_JOURS}
          />
        ) : (
          <p className="text-base">
            <Link href="/inscription" className="font-semibold text-vert underline underline-offset-2">
              Crée un compte gratuit
            </Link>{" "}
            pour essayer Premium {ESSAI_JOURS} jours.
          </p>
        )
      ) : null}

      <section className="flex flex-col gap-2 text-sm leading-6 text-doux">
        <p>
          Essai gratuit de {ESSAI_JOURS} jours pour un premier abonnement. Le paiement se fait sur la page sécurisée de
          Stripe : AF Pro ne voit ni ne garde ta carte.
        </p>
        <p>
          AF Pro n&apos;augmente pas tes chances par lui-même : il t&apos;aide à organiser ta préparation. L&apos;indice de
          préparation n&apos;est pas une probabilité de réussite.
        </p>
      </section>
    </>
  );
}
