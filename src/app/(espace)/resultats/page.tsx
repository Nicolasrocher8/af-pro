import type { Metadata } from "next";
import { Fiabilite } from "@/components/ui";
import { getUtilisateur } from "@/lib/supabase/server";
import { ImportPilotest } from "./import";

export const metadata: Metadata = { title: "Résultats" };

const dateHeure = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Paris" });

type Rejet = { ligne: number; raison: string };

export default async function Resultats() {
  const { supabase, user } = await getUtilisateur();
  const [imports, total] =
    supabase && user
      ? await Promise.all([
          supabase
            .from("imports")
            .select("id, fichier_nom, lignes_lues, nouvelles, deja_importees, rejetees, identiques_dans_fichier, rejets, created_at")
            .order("created_at", { ascending: false })
            .limit(30),
          supabase.from("tentatives").select("id", { count: "exact", head: true }),
        ])
      : [null, null];

  return (
    <>
      <header className="flex flex-col gap-2">
        <h1 className="font-serif text-3xl font-medium sm:text-4xl">Résultats Pilotest</h1>
        <p className="text-sm text-doux">
          {total?.count ? (
            <>
              <span className="font-mono text-encre">{total.count}</span> tentative{total.count > 1 ? "s" : ""} enregistrée
              {total.count > 1 ? "s" : ""}. Les statistiques arrivent à l&apos;étape suivante.
            </>
          ) : (
            "Aucune tentative pour l'instant : importe ton premier export."
          )}
        </p>
      </header>

      <ImportPilotest />

      <section className="flex flex-col gap-3">
        <h2 className="font-serif text-xl font-medium">Historique des imports</h2>
        {!imports?.data?.length ? (
          <p className="text-sm text-doux">Aucun import pour l&apos;instant.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-filet border-y border-filet">
            {imports.data.map((i) => {
              const rejets = (i.rejets as Rejet[]) ?? [];
              return (
                <li key={i.id} className="flex flex-col gap-1 py-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <span className="text-sm font-semibold">{dateHeure.format(new Date(i.created_at))}</span>
                    <span className="truncate text-xs text-doux">{i.fichier_nom}</span>
                  </div>
                  <p className="font-mono text-xs leading-5">
                    {i.lignes_lues} lues · <span className="text-vert">{i.nouvelles} nouvelles</span> · {i.deja_importees} déjà importées ·{" "}
                    {i.rejetees} rejetées
                    {i.identiques_dans_fichier ? ` · ${i.identiques_dans_fichier} identiques dans le fichier` : ""}
                  </p>
                  {rejets.length > 0 ? (
                    <details className="text-xs">
                      <summary className="cursor-pointer text-doux">Lignes rejetées</summary>
                      <ul className="mt-1 font-mono">
                        {rejets.slice(0, 50).map((r) => (
                          <li key={r.ligne}>
                            Ligne {r.ligne} : {r.raison}
                          </li>
                        ))}
                      </ul>
                    </details>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <Fiabilite niveau="N4">Le classement des épreuves par aptitude est une interprétation de leurs noms.</Fiabilite>
    </>
  );
}
