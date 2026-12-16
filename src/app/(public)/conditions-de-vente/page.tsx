import type { Metadata } from "next";
import Link from "next/link";
import { ESSAI_JOURS } from "@/lib/stripe/serveur";
import { Brouillon } from "../brouillon";

export const metadata: Metadata = { title: "Conditions de vente" };

export default function ConditionsDeVente() {
  return (
    <section className="flex flex-col gap-5">
      <h1 className="font-serif text-3xl font-medium">Conditions de vente</h1>
      <Brouillon />
      <div className="flex max-w-prose flex-col gap-4 text-base leading-7">
        <h2 className="font-serif text-xl font-medium">1. Ce qui est vendu</h2>
        <p>
          Un abonnement à MyCadet Premium, mensuel ou annuel, qui ouvre les contenus marqués Premium. Le détail et les prix
          sont sur la page{" "}
          <Link href="/tarifs" className="text-vert underline underline-offset-2">
            Tarifs
          </Link>
          . [Prix toutes taxes comprises, ou mention de la franchise de TVA, à préciser.]
        </p>
        <h2 className="font-serif text-xl font-medium">2. Essai gratuit</h2>
        <p>
          Un premier abonnement commence par {ESSAI_JOURS} jours d&apos;essai gratuit. Sans résiliation avant la fin de
          l&apos;essai, l&apos;abonnement choisi est prélevé à cette date. La date du premier prélèvement est affichée dans
          ton profil.
        </p>
        <h2 className="font-serif text-xl font-medium">3. Paiement et renouvellement</h2>
        <p>
          Le paiement est traité par Stripe ; MyCadet ne voit ni ne conserve tes données bancaires. L&apos;abonnement se
          renouvelle automatiquement à chaque période (mois ou année) jusqu&apos;à sa résiliation.
        </p>
        <h2 className="font-serif text-xl font-medium">4. Résiliation</h2>
        <p>
          Tu peux résilier à tout moment depuis ton profil, rubrique Abonnement, puis « Gérer mon abonnement ». Premium
          reste ouvert jusqu&apos;à la fin de la période déjà payée ; aucun nouveau prélèvement n&apos;a lieu.
        </p>
        <h2 className="font-serif text-xl font-medium">5. Droit de rétractation</h2>
        <p>
          Tu disposes de 14 jours à compter de ta souscription pour te rétracter, en écrivant à [adresse e-mail de
          contact]. En demandant l&apos;accès immédiat à Premium, tu acceptes que le service commence avant la fin de ce
          délai ; en cas de rétractation, [règles de remboursement à valider par un juriste].
        </p>
        <h2 className="font-serif text-xl font-medium">6. Ce que Premium ne promet pas</h2>
        <p>
          MyCadet est une aide à la préparation. Il ne garantit aucun résultat aux sélections. Les indices PSY0, PSY1 et
          PSY2 sont des repères d&apos;entraînement, pas des probabilités de réussite. MyCadet ne fournit aucun test
          psychotechnique ou psychomoteur.
        </p>
        <h2 className="font-serif text-xl font-medium">7. Réclamations et médiation</h2>
        <p>
          Pour toute réclamation : [adresse e-mail de contact]. En cas de litige non résolu, tu peux recourir gratuitement
          au médiateur de la consommation : [nom et coordonnées du médiateur].
        </p>
      </div>
    </section>
  );
}
