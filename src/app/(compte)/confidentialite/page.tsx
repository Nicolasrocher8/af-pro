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
          <li>ton adresse e-mail et, si tu les renseignes, ton prénom, ta situation et ton apparence préférée ;</li>
          <li>les tentatives des exports Pilotest que tu importes toi-même, telles qu&apos;écrites dans le fichier ;</li>
          <li>les échéances que tu ajoutes ;</li>
          <li>les analyses rédigées par l&apos;IA quand tu en demandes une, avec le résumé chiffré qui a servi à les écrire ;</li>
          <li>un journal des opérations sensibles (imports, suppression de compte), lisible par l&apos;administrateur seul.</li>
        </ul>
        <p>
          Tu peux télécharger toutes tes données et supprimer ton compte depuis ton profil. La suppression efface
          définitivement tout ce qui t&apos;appartient.
        </p>
        <p>
          Quand tu lances une analyse, un résumé de tes statistiques (noms d&apos;épreuves, Stanines médianes, nombres de
          tentatives, tendances) est envoyé à Anthropic, qui fournit l&apos;IA Claude. Ce résumé ne contient ni ton nom, ni
          ton adresse e-mail, ni tes tentatives une à une.
        </p>
        <p>AF Pro ne demande jamais ton mot de passe Pilotest et n&apos;accède jamais à ton compte Pilotest.</p>
      </div>
    </section>
  );
}
