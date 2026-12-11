import type { Metadata } from "next";
import { textes } from "@/i18n";
import { getUtilisateur } from "@/lib/supabase/server";
import { FormulaireProfil, FormulaireSuppression } from "./formulaires";

const t = textes();

export const metadata: Metadata = { title: t.nav.profil };

export default async function Profil() {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) {
    return <h1 className="font-serif text-3xl font-medium">{t.profil.titre}</h1>;
  }
  const { data: profil } = await supabase.from("profiles").select("prenom, profil_candidat, theme").eq("id", user.id).maybeSingle();
  return (
    <>
      <header className="flex flex-col gap-1">
        <h1 className="font-serif text-3xl font-medium sm:text-4xl">{t.profil.titre}</h1>
        <p className="text-sm text-doux">{user.email}</p>
      </header>
      <FormulaireProfil profil={profil ?? { prenom: null, profil_candidat: null, theme: "systeme" }} />
      <section className="flex flex-col gap-3 border-t border-filet pt-6">
        <h2 className="font-serif text-xl font-medium">{t.profil.donnees}</h2>
        {/* Lien simple : le navigateur télécharge le fichier, sans script. */}
        <a href="/api/export" download className="self-start text-sm text-vert underline underline-offset-2">
          {t.profil.exporter}
        </a>
      </section>
      <section className="flex flex-col gap-3 border-t border-filet pt-6">
        <h2 className="font-serif text-xl font-medium">{t.profil.suppressionTitre}</h2>
        <FormulaireSuppression />
      </section>
    </>
  );
}
