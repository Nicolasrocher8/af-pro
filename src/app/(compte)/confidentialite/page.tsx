import type { Metadata } from "next";
import { Message } from "@/components/ui";

export const metadata: Metadata = { title: "Confidentialité" };

// Résumé factuel de ce que la version actuelle enregistre. La politique complète sera rédigée
// et relue avant l'ouverture au public (phase 6).
export default function Confidentialite() {
  return (
    <section className="flex flex-col gap-5">
      <h1 className="font-serif text-3xl font-medium">Confidentialité</h1>
      <Message>Version provisoire. La politique complète sera rédigée et relue avant l&apos;ouverture au public.</Message>
      <div className="flex flex-col gap-4 font-serif text-base leading-6">
        <p>Ce que cette version enregistre, sur des serveurs situés dans l&apos;Union européenne :</p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>ton adresse e-mail et, si tu les renseignes, ton prénom, ta situation, ton apparence préférée et ton avatar (photo stockée dans un espace privé, ou pilote illustré) ;</li>
          <li>les tentatives des exports Pilotest que tu importes toi-même, telles qu&apos;écrites dans le fichier ;</li>
          <li>le temps actif passé sur les fiches PSY2 (l&apos;onglet doit rester visible ; le texte consulté n&apos;est pas enregistré) ;</li>
          <li>les échéances que tu ajoutes, tes disponibilités d&apos;entraînement et les séances que tu coches ;</li>
          <li>les erreurs que tu signales sur une fiche de cours (le message que tu écris) ;</li>
          <li>tes réponses aux quiz de culture aéronautique ;</li>
          <li>tes résultats au test de niveau d&apos;anglais, ton objectif et tes révisions de vocabulaire (ce que tu dis ou écris dans l&apos;expression orale n&apos;est ni enregistré ni envoyé) ;</li>
          <li>l&apos;état de ton abonnement Premium (offre, statut, dates) et ton identifiant client chez Stripe ; ta carte bancaire reste chez Stripe, MyCadet ne la voit jamais ;</li>
          <li>un journal des opérations sensibles (imports, suppression de compte), lisible par l&apos;administrateur seul.</li>
        </ul>
        <p>
          Tu peux télécharger toutes tes données et supprimer ton compte depuis ton profil. La suppression efface
          définitivement tout ce qui t&apos;appartient.
        </p>
        <p>
          L&apos;analyse de tes résultats est calculée par l&apos;appli elle-même : aucune de tes données n&apos;est envoyée
          à un service d&apos;intelligence artificielle.
        </p>
        <p>
          Si tu t&apos;abonnes, le paiement est traité par Stripe, qui reçoit ton adresse e-mail et les données de paiement
          que tu saisis sur sa page. La suppression de ton compte arrête d&apos;abord ton abonnement chez Stripe.
        </p>
        <p>MyCadet ne demande jamais ton mot de passe Pilotest et n&apos;accède jamais à ton compte Pilotest.</p>
      </div>
    </section>
  );
}
