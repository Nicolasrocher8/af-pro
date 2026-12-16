import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { jourParis } from "@/lib/programme/programme";
import { getUtilisateur } from "@/lib/supabase/server";
import { FormulaireOffre } from "./formulaire";

export const metadata: Metadata = { title: "Premium" };

const jour = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeZone: "Europe/Paris" });
const STATUTS: Record<string, string> = {
  trialing: "essai",
  active: "actif",
  past_due: "paiement en relance",
  unpaid: "impayé",
  canceled: "résilié",
  incomplete: "incomplet",
  incomplete_expired: "expiré",
  paused: "en pause",
};

type Ligne = {
  email: string;
  statut: string | null;
  offre: string | null;
  fin_periode: string | null;
  resiliation_prevue: boolean;
  offert_jusqu_au: string | null;
};

export default async function AdminPremium() {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) notFound();
  const { data: admin } = await supabase.rpc("est_admin");
  if (admin !== true) notFound();
  const { data } = await supabase.rpc("liste_premium");
  const lignes = (data ?? []) as Ligne[];
  const dans30Jours = new Date();
  dans30Jours.setUTCDate(dans30Jours.getUTCDate() + 30);
  const dansUnMois = jourParis(dans30Jours);

  return (
    <>
      <header className="flex flex-col gap-3">
        <Link href="/admin" className="text-sm text-doux underline underline-offset-2">
          Administration
        </Link>
        <h1 className="font-serif text-3xl font-medium sm:text-4xl">Premium</h1>
        <p className="max-w-prose text-base leading-7">
          Offre Premium à un testeur jusqu&apos;à une date (un an au plus). Les abonnements payants, eux, sont gérés par
          Stripe : MyCadet n&apos;en garde que l&apos;état.
        </p>
      </header>
      <FormulaireOffre dansUnMois={dansUnMois} />
      <section className="flex flex-col gap-3">
        <h2 className="font-serif text-xl font-medium">Comptes concernés</h2>
        {lignes.length === 0 ? (
          <p className="text-sm text-doux">Aucun abonnement ni Premium offert pour l&apos;instant.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-filet border-y border-filet text-sm">
            {lignes.map((l) => (
              <li key={l.email} className="flex flex-col gap-0.5 py-3">
                <span className="font-semibold">{l.email}</span>
                {l.statut ? (
                  <span className="text-doux">
                    Abonnement {l.offre ?? ""} : {STATUTS[l.statut] ?? l.statut}
                    {l.fin_periode ? `, période jusqu'au ${jour.format(new Date(l.fin_periode))}` : ""}
                    {l.resiliation_prevue ? ", résiliation prévue" : ""}
                  </span>
                ) : null}
                {l.offert_jusqu_au ? (
                  <span className="text-doux">Premium offert jusqu&apos;au {jour.format(new Date(`${l.offert_jusqu_au}T12:00:00Z`))}</span>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
