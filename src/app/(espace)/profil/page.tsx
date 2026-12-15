import type { Metadata } from "next";
import Link from "next/link";
import { CarteTempsPilotest } from "@/components/temps-pilotest";
import { Message } from "@/components/ui";
import { textes } from "@/i18n";
import { chargerStats } from "@/lib/stats/donnees";
import { getUtilisateur } from "@/lib/supabase/server";
import { seDeconnecter } from "../../(compte)/actions";
import { SectionAbonnement } from "./abonnement";
import { FormulaireAvatar, FormulaireMotivation, FormulaireProfil, FormulairePseudo, FormulaireSuppression } from "./formulaires";
import { ReglagesNotifications } from "./notifications";

const t = textes();

export const metadata: Metadata = { title: t.nav.profil };

export default async function Profil({ searchParams }: { searchParams: Promise<{ portail?: string }> }) {
  const { portail } = await searchParams;
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) {
    return <h1 className="font-serif text-3xl font-medium">{t.profil.titre}</h1>;
  }
  const [{ data: profil }, stats, { data: rappelsActifs }] = await Promise.all([
    supabase.from("profiles").select("prenom, profil_candidat, avatar_path, avatar_pilote, avatar_pilote_teint, pseudo, motivation_preparation").eq("id", user.id).maybeSingle(),
    chargerStats(),
    supabase.rpc("notifications_push_actives"),
  ]);
  const { data: avatar } = profil?.avatar_path
    ? await supabase.storage.from("avatars").createSignedUrl(profil.avatar_path, 60 * 60)
    : { data: null };
  return (
    <>
      <header className="flex flex-col gap-1">
        <h1 className="font-serif text-3xl font-medium sm:text-4xl">{t.profil.titre}</h1>
        <p className="text-sm text-doux">{user.email}</p>
      </header>
      <Link href="/installer" className="flex flex-col gap-1 rounded-lg border border-filet bg-carte p-4 hover:border-encre">
        <span className="font-serif text-lg font-medium">Installer AF Pro sur ton écran d&apos;accueil</span>
        <span className="text-sm text-doux">Le tutoriel pas à pas, pour iPhone, Android et ordinateur</span>
      </Link>
      <FormulaireAvatar avatarUrl={avatar?.signedUrl ?? null} pilote={profil?.avatar_pilote ?? "femme"} teint={profil?.avatar_pilote_teint ?? "defaut"} />
      <ReglagesNotifications initialActif={rappelsActifs === true} />
      <FormulairePseudo pseudo={profil?.pseudo ?? null} />
      <FormulaireProfil
        profil={profil ?? { prenom: null, profil_candidat: null }}
      />
      <FormulaireMotivation valeur={profil?.motivation_preparation ?? null} />
      <CarteTempsPilotest epreuves={stats?.epreuves ?? []} />
      <SectionAbonnement />
      {portail === "indisponible" ? (
        <Message type="erreur">La page de gestion de l&apos;abonnement n&apos;a pas pu s&apos;ouvrir. Réessaie dans un instant.</Message>
      ) : null}
      <form action={seDeconnecter} className="border-t border-filet pt-6">
        <button type="submit" className="min-h-11 rounded-full border border-encre px-5 text-sm font-semibold hover:bg-surligneur">
          {t.comptes.deconnexion}
        </button>
      </form>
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
