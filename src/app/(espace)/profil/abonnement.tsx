import { monAbonnement } from "@/lib/premium/donnees";
import { PREMIUM } from "@/lib/offre";
import { ESSAI_JOURS, formaterPrix, prixAffiches } from "@/lib/stripe/serveur";
import { gererAbonnement } from "@/lib/stripe/actions";
import { FormulaireAbonnement } from "../../(public)/tarifs/formulaire";
import { FormulaireCodeFamille } from "./formulaires";

const jour = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "Europe/Paris" });
const date = (iso: string) => jour.format(new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso));

/** État de l'abonnement, en clair, et accès au portail Stripe pour le gérer ou le résilier. */
export async function SectionAbonnement() {
  const [{ abonnement: a, premium }, prix] = await Promise.all([monAbonnement(), prixAffiches()]);
  const offre = a?.offre === "annuel" ? "annuel" : "mensuel";
  let texte: string;
  if (a?.statut === "trialing" && a.fin_periode) {
    texte = a.resiliation_prevue
      ? `Essai gratuit jusqu'au ${date(a.fin_periode)}. Tu as résilié : aucun prélèvement ne sera fait.`
      : `Essai gratuit jusqu'au ${date(a.fin_periode)}. Premier prélèvement à cette date, sauf si tu résilies avant.`;
  } else if (a?.statut === "active" && a.fin_periode) {
    texte = a.resiliation_prevue
      ? `Abonnement ${offre} résilié : Premium reste ouvert jusqu'au ${date(a.fin_periode)}.`
      : `Abonnement ${offre} actif. Prochain renouvellement le ${date(a.fin_periode)}.`;
  } else if (a?.statut === "past_due" || a?.statut === "unpaid") {
    texte = "Le dernier paiement n'est pas passé. Mets à jour ta carte depuis « Gérer mon abonnement ».";
  } else if (premium && a?.offert_jusqu_au === "9999-12-31") {
    texte = "Premium offert par le code familial. Aucun paiement ne sera prélevé.";
  } else if (premium && a?.offert_jusqu_au) {
    texte = `Premium offert jusqu'au ${date(a.offert_jusqu_au)}.`;
  } else {
    texte = "Formule gratuite : ton suivi Pilotest, ton indice et ton programme restent gratuits.";
  }
  return (
    <section className="flex flex-col gap-3 border-t border-filet pt-6">
      <h2 className="font-serif text-xl font-medium">Abonnement</h2>
      <p className="max-w-prose text-base leading-7">{texte}</p>
      {a?.stripe_client ? (
        <form action={gererAbonnement}>
          <button type="submit" className="min-h-11 rounded-full border border-encre px-5 text-sm font-semibold hover:bg-surligneur">
            Gérer mon abonnement
          </button>
          <p className="mt-2 text-xs text-doux">Résilier, changer de carte ou d&apos;offre, voir les factures : sur la page sécurisée de Stripe.</p>
        </form>
      ) : null}
      {premium ? null : (
        <>
          <section className="flex flex-col gap-3 rounded-lg border border-filet bg-carte p-4">
            <div>
              <h3 className="font-serif text-xl font-medium">Choisir un forfait</h3>
              <p className="mt-1 text-sm text-doux">Inclus avec Premium :</p>
              <ul className="mt-2 flex list-disc flex-col gap-1 pl-5 text-sm leading-6">
                {PREMIUM.map((element) => <li key={element}>{element}</li>)}
              </ul>
            </div>
            {prix ? (
              <FormulaireAbonnement mensuel={formaterPrix(prix.mensuel)} annuel={formaterPrix(prix.annuel)} essaiJours={ESSAI_JOURS} />
            ) : (
              <p className="text-sm text-doux">Les forfaits ne sont pas disponibles pour le moment.</p>
            )}
          </section>
          <details className="rounded-lg border border-filet p-4">
            <summary className="min-h-11 cursor-pointer py-2 font-medium">J&apos;ai un code</summary>
            <div className="pt-3"><FormulaireCodeFamille /></div>
          </details>
        </>
      )}
    </section>
  );
}
