import type { Metadata } from "next";
import Image from "next/image";
import { CarteTempsPilotest } from "@/components/temps-pilotest";
import { Message } from "@/components/ui";
import { textes } from "@/i18n";
import { type Echeance } from "@/lib/programme/echeances";
import { estSessionPsy0Choisie } from "@/lib/programme/sessions-psy0";
import { chargerStats } from "@/lib/stats/donnees";
import { getUtilisateur } from "@/lib/supabase/server";
import { seDeconnecter } from "../../(compte)/actions";
import { FormulaireSessionPsy0 } from "../programme/formulaires";
import { SectionAbonnement } from "./abonnement";
import { FormulaireAvatar, FormulaireAvionPrefere, FormulaireProfil, FormulairePseudo, FormulaireSuppression, FormulaireVisibilite } from "./formulaires";
import { InvitationInstallation } from "./installation";
import { ReglagesNotifications } from "./notifications";

const t = textes();

export const metadata: Metadata = { title: t.nav.profil };

export default async function Profil({ searchParams }: { searchParams: Promise<{ portail?: string }> }) {
  const { portail } = await searchParams;
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) {
    return <h1 className="font-serif text-3xl font-medium">{t.profil.titre}</h1>;
  }
  const [{ data: profil }, stats, { data: rappelsActifs }, { data: echeances }] = await Promise.all([
    supabase.from("profiles").select("created_at, prenom, profil_candidat, avatar_path, avatar_pilote, avatar_pilote_teint, pseudo, avion_prefere, visibilite").eq("id", user.id).maybeSingle(),
    chargerStats(),
    supabase.rpc("notifications_push_actives"),
    supabase.from("echeances").select("id, etape, libelle, date_cible, nature, source_url").order("date_cible"),
  ]);
  const sessionChoisie = ((echeances ?? []) as Echeance[]).find(estSessionPsy0Choisie);
  const { data: avatar } = profil?.avatar_path
    ? await supabase.storage.from("avatars").createSignedUrl(profil.avatar_path, 60 * 60)
    : { data: null };
  const ageCompteEnJours = profil?.created_at
    ? Math.floor((Date.now() - new Date(profil.created_at).getTime()) / 86_400_000)
    : 0;
  const dateParis = new Intl.DateTimeFormat("fr-CA", {
    timeZone: "Europe/Paris",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  const [annee, mois, jour] = dateParis.split("-").map(Number);
  const ageNicolas = annee - 2008 - (mois < 4 || (mois === 4 && jour < 30) ? 1 : 0);
  return (
    <>
      <header className="flex flex-col gap-1">
        <h1 className="font-serif text-3xl font-medium sm:text-4xl">{t.profil.titre}</h1>
        <p className="text-sm text-doux">{user.email}</p>
      </header>
      {ageCompteEnJours < 7 ? <InvitationInstallation /> : null}
      <FormulaireAvatar avatarUrl={avatar?.signedUrl ?? null} pilote={profil?.avatar_pilote ?? "femme"} teint={profil?.avatar_pilote_teint ?? "defaut"} />
      <ReglagesNotifications initialActif={rappelsActifs === true} />
      <FormulairePseudo pseudo={profil?.pseudo ?? null} />
      <FormulaireVisibilite visibilite={profil?.visibilite === "public" ? "public" : "prive"} />
      <FormulaireProfil
        profil={profil ?? { prenom: null, profil_candidat: null }}
      />
      <FormulaireAvionPrefere valeur={profil?.avion_prefere ?? null} />
      <section className="flex flex-col gap-4 border-t border-filet pt-6">
        <div className="flex flex-col gap-1">
          <h2 className="font-serif text-xl font-medium">Ma session PSY0</h2>
          <p className="text-sm text-doux">
            Choisis la session que tu vises parmi les dates proposées. MyCadet ne permet pas d&apos;ajouter d&apos;autres échéances.
          </p>
        </div>
        {sessionChoisie ? <p className="text-sm">Session actuelle : <strong>{sessionChoisie.libelle.replace("Session PSY0 visée · ", "")}</strong></p> : null}
        <FormulaireSessionPsy0 sessionChoisie={sessionChoisie?.date_cible.slice(0, 10) ?? ""} />
      </section>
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
      <section className="flex flex-col gap-5 border-t border-filet pt-6" aria-labelledby="a-propos-af-pro">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-semibold tracking-wider text-ocre uppercase">Une équipe de candidats, au service des candidats</p>
          <h2 id="a-propos-af-pro" className="font-serif text-2xl font-medium">Derrière MyCadet, deux passionnés</h2>
        </div>
        <p className="max-w-prose text-sm leading-6 text-doux">
          Nous préparons nous-mêmes les sélections Cadets Air France. MyCadet est née de cette expérience : nous construisons, avec passion, les outils que nous aurions aimé avoir pour nous entraîner et progresser. Notre objectif est d&apos;accompagner chaque candidat avec des ressources concrètes, pensées par des candidats.
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          <article className="flex flex-col gap-4 rounded-lg border border-filet bg-carte p-4 sm:flex-row sm:items-start">
            <Image
              src="/nicolas-rocher.jpg"
              alt="Portrait de Nicolas Rocher, Founder de MyCadet"
              width={1400}
              height={1867}
              className="size-24 shrink-0 rounded-full object-cover object-[50%_25%]"
            />
            <div className="flex flex-col gap-2">
              <div><h3 className="font-serif text-lg font-medium">Nicolas Rocher</h3><p className="text-xs font-semibold tracking-wide text-ocre uppercase">Founder</p></div>
              <p className="text-sm leading-6 text-doux">Nicolas a {ageNicolas} ans et est né le 30 avril 2008. Étudiant en Bachelor systèmes aéronautiques et spatiaux à l&apos;ESME Bordeaux, il prépare les sélections Cadets Air France. Candidat lui-même, il a lancé MyCadet pour aider d&apos;autres aspirants pilotes à s&apos;entraîner et à suivre leurs progrès.</p>
            </div>
          </article>
          <article className="flex flex-col gap-4 rounded-lg border border-filet bg-carte p-4 sm:flex-row sm:items-start">
            <Image
              src="/raphael-gobert.jpg"
              alt="Portrait de Raphaël Gobert, Co-founder de MyCadet"
              width={1146}
              height={1373}
              className="size-24 shrink-0 rounded-full object-cover object-[50%_25%]"
            />
            <div className="flex flex-col gap-2">
              <div><h3 className="font-serif text-lg font-medium">Raphaël Gobert</h3><p className="text-xs font-semibold tracking-wide text-ocre uppercase">Co-founder</p></div>
              <p className="text-sm leading-6 text-doux">Âgé de 18 ans et né à Bordeaux, Raphaël étudie en Bachelor systèmes aéronautiques et spatiaux à l&apos;ESME Bordeaux. Élève pilote à LFCH, il prépare les sélections Cadets Air France et se destine au pilotage de ligne. Il a aussi créé l&apos;Academic Padel Cup, le plus grand tournoi de padel étudiant de France. Passionné d&apos;aviation et d&apos;entrepreneuriat, il aime relever des défis et mener des projets de A à Z.</p>
            </div>
          </article>
        </div>
      </section>
      <section className="flex flex-col gap-3 border-t border-filet pt-6">
        <h2 className="font-serif text-xl font-medium">{t.profil.suppressionTitre}</h2>
        <FormulaireSuppression />
      </section>
    </>
  );
}
