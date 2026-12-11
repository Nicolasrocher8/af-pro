import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fiabilite } from "@/components/ui";
import { getUtilisateur } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Administration" };

const dateHeure = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Paris" });

// Réservée aux comptes inscrits dans la table « administrateurs » ; les autres voient une page introuvable.
export default async function Admin() {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) notFound();
  const { data: estAdmin } = await supabase.rpc("est_admin");
  if (estAdmin !== true) notFound();

  const [epreuves, aptitudes, journal] = await Promise.all([
    supabase.from("epreuves").select("nom_pilotest, aptitude_id, phases, niveau_fiabilite").order("nom_pilotest"),
    supabase.from("aptitudes").select("id, nom").order("ordre"),
    supabase.from("journal").select("id, action, details, created_at").order("created_at", { ascending: false }).limit(50),
  ]);
  const nomAptitude = new Map((aptitudes.data ?? []).map((a) => [a.id, a.nom]));

  return (
    <>
      <h1 className="font-serif text-3xl font-medium sm:text-4xl">Administration</h1>
      <Link href="/admin/contenus" className="flex flex-col gap-1 rounded-lg border border-filet bg-carte p-4 hover:border-encre">
        <span className="font-serif text-lg font-medium">Contenus</span>
        <span className="text-sm text-doux">Fiches des cours, sources, signalements d&apos;erreur</span>
      </Link>
      <Link href="/admin/premium" className="flex flex-col gap-1 rounded-lg border border-filet bg-carte p-4 hover:border-encre">
        <span className="font-serif text-lg font-medium">Premium</span>
        <span className="text-sm text-doux">Abonnements, Premium offert aux testeurs</span>
      </Link>
      <section className="flex flex-col gap-3">
        <h2 className="font-serif text-xl font-medium">Épreuves Pilotest et aptitudes</h2>
        <Fiabilite niveau="N4">
          Classement déduit des noms d&apos;épreuves. La modification depuis cette page arrive avec le gestionnaire de
          contenu ; d&apos;ici là, elle se fait dans l&apos;éditeur de tables de Supabase.
        </Fiabilite>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[32rem] text-left text-sm">
            <thead className="border-b border-encre text-doux">
              <tr>
                <th className="py-2 pr-4 font-normal">Épreuve</th>
                <th className="py-2 pr-4 font-normal">Aptitude</th>
                <th className="py-2 pr-4 font-normal">Phases</th>
                <th className="py-2 font-normal">Fiabilité</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-filet">
              {(epreuves.data ?? []).map((e) => (
                <tr key={e.nom_pilotest}>
                  <td className="py-2 pr-4">{e.nom_pilotest}</td>
                  <td className="py-2 pr-4">{e.aptitude_id ? nomAptitude.get(e.aptitude_id) : <span className="text-doux">non classée</span>}</td>
                  <td className="py-2 pr-4 font-mono text-xs uppercase">{(e.phases as string[]).join(", ") || "—"}</td>
                  <td className="py-2 font-mono text-xs">{e.niveau_fiabilite}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="font-serif text-xl font-medium">Journal des opérations sensibles</h2>
        {(journal.data ?? []).length === 0 ? (
          <p className="text-sm text-doux">Aucune opération enregistrée pour l&apos;instant.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-filet text-sm">
            {journal.data!.map((j) => (
              <li key={j.id} className="flex flex-wrap gap-x-4 py-2">
                <span className="font-mono text-xs text-doux">{dateHeure.format(new Date(j.created_at))}</span>
                <span>{j.action}</span>
                <span className="font-mono text-xs text-doux">{JSON.stringify(j.details)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
