import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Bouton } from "@/components/ui";
import { RUBRIQUES, type Rubrique } from "@/lib/contenus/fiche";
import { getUtilisateur } from "@/lib/supabase/server";
import { marquerTraite } from "./actions";

export const metadata: Metadata = { title: "Contenus" };

const dateHeure = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Paris" });

export default async function AdminContenus() {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) notFound();
  const { data: admin } = await supabase.rpc("est_admin");
  if (admin !== true) notFound();

  const [fiches, signalements] = await Promise.all([
    supabase.from("contenus").select("id, slug, rubrique, titre, niveau_fiabilite, publie, verifie_le").order("rubrique").order("ordre"),
    supabase
      .from("signalements")
      .select("id, message, created_at, contenus(slug, titre)")
      .eq("traite", false)
      .order("created_at", { ascending: false })
      .limit(100),
  ]);

  return (
    <>
      <header className="flex flex-col gap-3">
        <Link href="/admin" className="text-sm text-doux underline underline-offset-2">
          Administration
        </Link>
        <h1 className="font-serif text-3xl font-medium sm:text-4xl">Contenus</h1>
        <Link href="/admin/contenus/editer" className="self-start rounded-full bg-encre px-5 py-2.5 text-sm font-semibold text-sur-encre">
          Nouvelle fiche
        </Link>
      </header>

      <section className="flex flex-col gap-3">
        <h2 className="font-serif text-xl font-medium">Signalements à traiter</h2>
        {(signalements.data ?? []).length === 0 ? (
          <p className="text-sm text-doux">Aucun signalement en attente.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-filet text-sm">
            {signalements.data!.map((s) => {
              const c = s.contenus as unknown as { slug: string; titre: string } | null;
              return (
                <li key={s.id} className="flex flex-col gap-2 py-3">
                  <span className="font-mono text-xs text-doux">{dateHeure.format(new Date(s.created_at))}</span>
                  {c ? (
                    <Link href={`/cours/fiche/${c.slug}`} className="font-semibold underline underline-offset-2">
                      {c.titre}
                    </Link>
                  ) : null}
                  <p className="whitespace-pre-line">{s.message}</p>
                  <form action={marquerTraite}>
                    <input type="hidden" name="id" value={s.id} />
                    <Bouton type="submit" variante="contour">
                      Marquer comme traité
                    </Bouton>
                  </form>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-serif text-xl font-medium">Fiches</h2>
        {(fiches.data ?? []).length === 0 ? (
          <p className="text-sm text-doux">Aucune fiche pour l&apos;instant.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-filet text-sm">
            {fiches.data!.map((f) => (
              <li key={f.id} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 py-2">
                <span className="font-mono text-xs text-doux">{RUBRIQUES[f.rubrique as Rubrique]}</span>
                <Link href={`/admin/contenus/editer?id=${f.id}`} className="underline underline-offset-2">
                  {f.titre}
                </Link>
                <span className="font-mono text-xs">{f.niveau_fiabilite}</span>
                <span className={`text-xs ${f.publie ? "text-vert" : "text-ocre"}`}>{f.publie ? "publiée" : "brouillon"}</span>
                <span className="text-xs text-doux">vérifiée le {f.verifie_le}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
