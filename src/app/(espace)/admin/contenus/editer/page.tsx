import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { texteFiche } from "@/lib/contenus/donnees";
import type { Fiche } from "@/lib/contenus/fiche";
import { getUtilisateur } from "@/lib/supabase/server";
import { FormulaireFiche } from "./formulaire";

export const metadata: Metadata = { title: "Modifier une fiche" };

export default async function EditerFiche({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) notFound();
  const { data: admin } = await supabase.rpc("est_admin");
  if (admin !== true) notFound();
  const { id } = await searchParams;

  const [fiche, aptitudes] = await Promise.all([
    id && /^[0-9a-f-]{36}$/.test(id)
      ? supabase
          .from("contenus")
          .select("id, slug, rubrique, titre, resume, aptitude_id, niveau_fiabilite, sources, ordre, publie, premium, publie_le, verifie_le")
          .eq("id", id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    supabase.from("aptitudes").select("id, nom").order("ordre"),
  ]);
  if (id && !fiche.data) notFound();
  const complete = fiche.data ? ({ ...fiche.data, corps: await texteFiche(fiche.data.id) } as Fiche) : null;

  return (
    <>
      <header className="flex flex-col gap-3">
        <Link href="/admin/contenus" className="text-sm text-doux underline underline-offset-2">
          Contenus
        </Link>
        <h1 className="font-serif text-3xl font-medium sm:text-4xl">{fiche.data ? "Modifier la fiche" : "Nouvelle fiche"}</h1>
      </header>
      <FormulaireFiche fiche={complete} aptitudes={aptitudes.data ?? []} />
    </>
  );
}
