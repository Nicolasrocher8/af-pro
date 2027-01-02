import type { Metadata } from "next";
import Image from "next/image";
import { CarteIndice } from "@/components/indice";
import { CarteTempsPilotest } from "@/components/temps-pilotest";
import { ChoixApparence } from "@/components/choix-apparence";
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
import { ProfilAeronautique } from "./profil-aeronautique";

const t = textes();

export const metadata: Metadata = { title: t.nav.profil };

function StatProfil({ valeur, libelle, couleur }: { valeur: string | number; libelle: string; couleur: string }) {
  return (
    <div className={`flex min-h-28 flex-col justify-center rounded-3xl p-4 text-center sm:min-h-32 sm:p-5 ${couleur}`}>
      <p className="font-serif text-3xl font-bold tabular-nums sm:text-4xl">{valeur}</p>
      <p className="mt-1 text-xs font-semibold leading-4 sm:text-sm">{libelle}</p>
    </div>
  );
}

function AccesRapide({ href, titre, texte, numero, couleur, accent }: { href: string; titre: string; texte: string; numero: string; couleur: string; accent: string }) {
  return (
    <a href={href} className="group flex min-h-32 items-center gap-4 rounded-3xl bg-carte p-5 transition hover:-translate-y-0.5 hover:shadow-md sm:p-6">
      <span className={`grid size-12 shrink-0 place-items-center rounded-full text-sm font-bold ${couleur}`}>{numero}</span>
      <span className="min-w-0 flex-1">
        <span className="block font-serif text-lg font-semibold sm:text-xl">{titre}</span>
        <span className="mt-1 block text-sm leading-5 text-doux">{texte}</span>
      </span>
      <span aria-hidden="true" className={`text-2xl font-bold transition-transform group-hover:translate-x-1 ${accent}`}>→</span>
    </a>
  );
}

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
    <div className="flex flex-col gap-9 sm:gap-11">
      <header className="flex flex-col gap-5" aria-labelledby="titre-profil">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 id="titre-profil" className="font-serif text-5xl font-bold tracking-tight sm:text-6xl">
            <span className="relative inline-block">
              <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-3 rounded-full bg-jaune sm:h-4" />
              <span className="relative">Toi</span>
            </span>
          </h1>
          <a href="#a-propos-mycadet" className="flex min-h-14 items-center gap-2 rounded-full bg-bleu px-4 py-2 text-sm font-bold text-white transition hover:brightness-95 sm:gap-3 sm:px-5 sm:text-base">
            <span className="flex shrink-0 items-center pl-1">
              <Image src="/nicolas-rocher.jpg" alt="" width={72} height={72} className="size-9 rounded-full border-2 border-white object-cover object-[50%_25%]" />
              <Image src="/raphael-gobert.jpg" alt="" width={72} height={72} className="-ml-3 size-9 rounded-full border-2 border-white object-cover object-[50%_25%]" />
            </span>
            <span>Qui sommes-nous&nbsp;?</span>
          </a>
        </div>
        <p className="text-base leading-6 text-doux sm:text-lg">
          {stats?.global.tentatives ?? 0} tentative{stats?.global.tentatives === 1 ? "" : "s"} Pilotest · {stats?.global.epreuvesMesurees ?? 0} épreuve{stats?.global.epreuvesMesurees === 1 ? "" : "s"} mesurée{stats?.global.epreuvesMesurees === 1 ? "" : "s"} · profil {profil?.visibilite === "public" ? "public" : "privé"}
        </p>
        <div className="flex flex-wrap items-center gap-3 rounded-3xl border border-filet bg-carte p-4 sm:gap-4 sm:p-5">
          <div className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-full border border-filet bg-surligneur font-serif text-xl font-bold text-bleu sm:size-16">
            {avatar?.signedUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatar.signedUrl} alt="" className="size-full object-cover" />
            ) : (profil?.prenom?.[0] ?? profil?.pseudo?.[0] ?? "M").toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-serif text-lg font-semibold sm:text-xl">{profil?.prenom || profil?.pseudo || "Ton compte MyCadet"}</p>
            <p className="truncate text-sm text-doux">{user.email}</p>
          </div>
          <span className="rounded-full bg-surligneur px-3 py-1.5 text-xs font-bold text-encre">{profil?.visibilite === "public" ? "Profil public" : "Profil privé"}</span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          <StatProfil valeur={stats?.global.tentatives ?? 0} libelle="tentatives importées" couleur="bg-bleu text-white" />
          <StatProfil valeur={stats?.global.epreuvesMesurees ?? 0} libelle="épreuves mesurées" couleur="bg-corail text-encre" />
          <StatProfil valeur={`${stats?.global.semainesActives8 ?? 0}/8`} libelle="semaines actives" couleur="bg-jaune text-encre" />
          <StatProfil valeur={ageCompteEnJours} libelle="jours sur MyCadet" couleur="bg-surligneur text-doux" />
        </div>
      </header>

      <nav aria-label="Accès rapides dans le profil" className="grid gap-3 lg:grid-cols-3">
        <AccesRapide href="#identite" titre="Ton identité" texte="Photo, prénom, pseudo et visibilité." numero="01" couleur="bg-corail/10 text-corail" accent="text-corail" />
        <AccesRapide href="#preparation" titre="Ta préparation" texte="Session PSY0, résultats Pilotest et préférences." numero="02" couleur="bg-jaune text-ocre" accent="text-ocre" />
        <AccesRapide href="#compte" titre="Ton compte" texte="Rappels, abonnement et données personnelles." numero="03" couleur="bg-bleu/10 text-bleu" accent="text-bleu" />
      </nav>

      <ProfilAeronautique />

      <section id="identite" className="scroll-mt-6 flex flex-col gap-4" aria-labelledby="titre-identite">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-bold tracking-wider text-ocre uppercase">Tes informations</p>
          <h2 id="titre-identite" className="font-serif text-2xl font-semibold sm:text-3xl">Identité et confidentialité</h2>
          <p className="max-w-2xl text-sm leading-6 text-doux">Choisis ce que les autres membres peuvent voir et garde tes informations à jour.</p>
        </div>
        <div className="grid gap-4 xl:grid-cols-2">
          <details className="rounded-3xl border border-filet bg-carte p-5 sm:p-6">
            <summary className="min-h-11 cursor-pointer list-none font-serif text-xl font-semibold marker:hidden">Photo et avatar <span className="ml-2 text-sm font-semibold text-bleu">Modifier ↓</span></summary>
            <p className="mt-2 text-sm leading-5 text-doux">Ajoute une photo ou choisis un avatar pilote.</p>
            <div className="mt-4"><FormulaireAvatar avatarUrl={avatar?.signedUrl ?? null} pilote={profil?.avatar_pilote ?? "femme"} teint={profil?.avatar_pilote_teint ?? "defaut"} /></div>
          </details>
          <div className="rounded-3xl border border-filet bg-carte p-5 sm:p-6">
            <h3 className="mb-4 font-serif text-xl font-semibold">Informations personnelles</h3>
            <FormulaireProfil profil={profil ?? { prenom: null, profil_candidat: null }} />
          </div>
          <FormulairePseudo pseudo={profil?.pseudo ?? null} />
          <FormulaireVisibilite visibilite={profil?.visibilite === "public" ? "public" : "prive"} />
        </div>
      </section>

      <section id="preparation" className="scroll-mt-6 flex flex-col gap-4" aria-labelledby="titre-preparation">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-bold tracking-wider text-ocre uppercase">Ton entraînement</p>
          <h2 id="titre-preparation" className="font-serif text-2xl font-semibold sm:text-3xl">Préparation et préférences</h2>
          <p className="max-w-2xl text-sm leading-6 text-doux">Règle ta session cible et retrouve ici ton activité Pilotest.</p>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <section className="flex flex-col gap-4 rounded-3xl border border-filet bg-carte p-5 sm:p-6" aria-labelledby="titre-session-psy0">
            <div>
              <h3 id="titre-session-psy0" className="font-serif text-xl font-semibold">Ma session PSY0</h3>
              <p className="mt-1 text-sm leading-5 text-doux">Choisis la session que tu vises parmi les dates proposées.</p>
            </div>
            {sessionChoisie ? <p className="text-sm">Session actuelle : <strong>{sessionChoisie.libelle.replace("Session PSY0 visée · ", "")}</strong></p> : null}
            <FormulaireSessionPsy0 sessionChoisie={sessionChoisie?.date_cible.slice(0, 10) ?? ""} />
          </section>
          <div className="rounded-3xl border border-filet bg-carte p-5 sm:p-6">
            <FormulaireAvionPrefere valeur={profil?.avion_prefere ?? null} />
          </div>
        </div>
        <CarteTempsPilotest epreuves={stats?.epreuves ?? []} />
        {stats ? (
          <details className="rounded-3xl border border-filet bg-carte p-5 sm:p-6">
            <summary className="min-h-11 cursor-pointer font-serif text-xl font-semibold">Voir mon indice de préparation</summary>
            <div className="pt-4"><CarteIndice indice={stats.indice} /></div>
          </details>
        ) : null}
      </section>

      <section id="compte" className="scroll-mt-6 flex flex-col gap-4" aria-labelledby="titre-compte">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-bold tracking-wider text-ocre uppercase">Réglages</p>
          <h2 id="titre-compte" className="font-serif text-2xl font-semibold sm:text-3xl">Compte et abonnement</h2>
          <p className="max-w-2xl text-sm leading-6 text-doux">Gère les rappels, l’installation et ton accès Premium.</p>
        </div>
        {ageCompteEnJours < 7 ? <InvitationInstallation /> : null}
        <ChoixApparence />
        <ReglagesNotifications initialActif={rappelsActifs === true} />
        {portail === "indisponible" ? <Message type="erreur">La page de gestion de l&apos;abonnement n&apos;a pas pu s&apos;ouvrir. Réessaie dans un instant.</Message> : null}
        <SectionAbonnement />
      </section>

      <section className="flex flex-col gap-4" aria-labelledby="titre-donnees">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-bold tracking-wider text-ocre uppercase">Accès et contrôle</p>
          <h2 id="titre-donnees" className="font-serif text-2xl font-semibold sm:text-3xl">Données et sécurité</h2>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <section className="flex flex-col items-start gap-3 rounded-3xl border border-filet bg-carte p-5 sm:p-6">
            <h3 className="font-serif text-xl font-semibold">Tes données</h3>
            <p className="text-sm leading-5 text-doux">Télécharge une copie des informations enregistrées sur ton compte.</p>
            {/* Lien simple : le navigateur télécharge le fichier, sans script. */}
            <a href="/api/export" download className="min-h-11 rounded-full border border-encre px-5 py-3 text-sm font-semibold text-encre underline-offset-2 hover:bg-surligneur">{t.profil.exporter}</a>
          </section>
          <section className="flex flex-col items-start gap-3 rounded-3xl border border-filet bg-carte p-5 sm:p-6">
            <h3 className="font-serif text-xl font-semibold">Déconnexion</h3>
            <p className="text-sm leading-5 text-doux">Ferme ta session MyCadet sur cet appareil.</p>
            <form action={seDeconnecter}>
              <button type="submit" className="min-h-11 rounded-full border border-encre px-5 text-sm font-semibold hover:bg-surligneur">{t.comptes.deconnexion}</button>
            </form>
          </section>
        </div>
      </section>

      <section id="a-propos-mycadet" className="scroll-mt-6 flex flex-col gap-5 rounded-3xl bg-surligneur p-5 sm:gap-6 sm:p-8" aria-labelledby="a-propos-af-pro">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-bold tracking-[.14em] text-ocre uppercase">Des candidats derrière MyCadet</p>
            <h2 id="a-propos-af-pro" className="mt-1 font-serif text-4xl font-extrabold leading-none tracking-tight sm:text-5xl">Qui sommes-nous&nbsp;?</h2>
          </div>
          <a href="https://www.instagram.com/mycadet_/" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-14 w-fit shrink-0 items-center gap-3 rounded-full bg-bleu px-4 py-2.5 text-sm font-bold text-white transition hover:brightness-95 sm:px-5 sm:text-base">
            <span className="flex shrink-0 items-center pl-1" aria-hidden="true">
              <Image src="/nicolas-rocher.jpg" alt="" width={72} height={72} className="size-9 rounded-full border-2 border-white object-cover object-[50%_25%]" />
              <Image src="/raphael-gobert.jpg" alt="" width={72} height={72} className="-ml-3 size-9 rounded-full border-2 border-white object-cover object-[50%_25%]" />
            </span>
            <span>Nous suivre sur Instagram&nbsp;↗</span>
          </a>
        </header>
        <p className="max-w-3xl text-sm leading-6 text-doux sm:text-base sm:leading-7">
          Nous préparons nous-mêmes les sélections Cadets Air France. MyCadet est née de cette expérience : nous construisons les outils que nous aurions aimé avoir pour nous entraîner et progresser, avec un objectif simple : donner à chaque candidat des ressources concrètes et les mêmes chances de rejoindre le cockpit.
        </p>
        <div className="flex flex-col gap-3">
          <article className="flex min-w-0 items-start gap-3 rounded-3xl border border-filet bg-carte p-3 sm:items-center sm:gap-5 sm:p-5">
            <Image src="/nicolas-rocher.jpg" alt="Portrait de Nicolas Rocher, fondateur de MyCadet" width={1400} height={1867} className="size-16 shrink-0 rounded-full border-4 border-surligneur object-cover object-[50%_25%] sm:size-24" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold tracking-wider text-ocre uppercase">Fondateur</p>
              <h3 className="mt-1 font-serif text-xl font-bold sm:text-2xl">Nicolas Rocher</h3>
              <p className="mt-2 text-sm leading-6 text-doux">Nicolas a {ageNicolas} ans et est né le 30 avril 2008. Étudiant en bachelor systèmes aéronautiques et spatiaux à l&apos;ESME Bordeaux et élève pilote de planeur au LFCS, il prépare les sélections Cadets Air France ainsi que l&apos;ENAC par la voie EPL(U). Candidat lui-même, il a lancé MyCadet pour aider d&apos;autres aspirants pilotes à s&apos;entraîner et à suivre leurs progrès.</p>
              <a href="https://www.linkedin.com/in/nicolas-rocher-7562b9374/" target="_blank" rel="noopener noreferrer" aria-label="Voir le profil LinkedIn de Nicolas Rocher" className="mt-3 inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-bleu/25 px-3.5 py-2 text-sm font-bold text-bleu transition hover:bg-bleu/5">
                <span aria-hidden="true" className="grid size-5 place-items-center rounded-sm bg-bleu text-[.65rem] font-extrabold text-white">in</span> LinkedIn ↗
              </a>
            </div>
          </article>
          <article className="flex min-w-0 items-start gap-3 rounded-3xl border border-filet bg-carte p-3 sm:items-center sm:gap-5 sm:p-5">
            <Image src="/raphael-gobert.jpg" alt="Portrait de Raphaël Gobert, co-fondateur de MyCadet" width={1146} height={1373} className="size-16 shrink-0 rounded-full border-4 border-surligneur object-cover object-[50%_25%] sm:size-24" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold tracking-wider text-ocre uppercase">Co-fondateur</p>
              <h3 className="mt-1 font-serif text-xl font-bold sm:text-2xl">Raphaël Gobert</h3>
              <p className="mt-2 text-sm leading-6 text-doux">Âgé de 18 ans et né à Bordeaux, Raphaël étudie en Bachelor systèmes aéronautiques et spatiaux à l&apos;ESME Bordeaux. Élève pilote à LFCH, il prépare les sélections Cadets Air France et se destine au pilotage de ligne. Il a aussi créé l&apos;Academic Padel Cup et aime mener des projets de A à Z.</p>
              <a href="https://www.linkedin.com/in/raphael-gobert-4a722b389/" target="_blank" rel="noopener noreferrer" aria-label="Voir le profil LinkedIn de Raphaël Gobert" className="mt-3 inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-bleu/25 px-3.5 py-2 text-sm font-bold text-bleu transition hover:bg-bleu/5">
                <span aria-hidden="true" className="grid size-5 place-items-center rounded-sm bg-bleu text-[.65rem] font-extrabold text-white">in</span> LinkedIn ↗
              </a>
            </div>
          </article>
        </div>
      </section>
      <section className="flex flex-col gap-3 rounded-3xl border border-erreur/30 bg-carte p-5 sm:p-6" aria-labelledby="titre-suppression">
        <h2 id="titre-suppression" className="font-serif text-xl font-semibold text-erreur">{t.profil.suppressionTitre}</h2>
        <p className="text-sm leading-5 text-doux">Cette action est définitive. Tu peux d&apos;abord exporter tes données dans la section précédente.</p>
        <FormulaireSuppression />
      </section>
    </div>
  );
}
