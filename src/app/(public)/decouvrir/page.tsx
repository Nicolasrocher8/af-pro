import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Apparition } from "@/components/vitrine/apparition";
import { CinematiqueAccueil } from "@/components/vitrine/cinematique-accueil";
import { Fiabilite } from "@/components/vitrine/fiabilite";
import { Fonctions } from "@/components/vitrine/fonctions";
import { SCRIPT_INTRO } from "@/components/vitrine/intro-cockpit-script";
import { PrixPremium } from "@/components/vitrine/prix-premium";
import { RecitDefilement } from "@/components/vitrine/recit-defilement";
import { TutoInstallation } from "@/components/vitrine/tuto-installation";
import { VisiteGuidee } from "@/components/vitrine/visite-guidee";
import { GRATUIT, PREMIUM } from "@/lib/offre";
import { ESSAI_JOURS, formaterPrix, prixAffiches } from "@/lib/stripe/serveur";

export const metadata: Metadata = {
  title: "Préparer les sélections Cadets avec méthode",
  description:
    "AF Pro analyse tes résultats Pilotest, te donne tes priorités de la semaine et des cours sourcés.",
};

const GARANTIES = [
  ["Ton mot de passe Pilotest", "AF Pro ne te le demande jamais. Tu importes toi-même ton fichier."],
  ["Des sources affichées", "Chaque fiche dit d'où vient l'information, de N1 à N4."],
  ["Tes données dans l'UE", "Elles sont hébergées en Europe. Le paiement passe par Stripe."],
  ["Sans engagement", "Le suivi reste gratuit. Premium se résilie en quelques clics."],
  ["Appli indépendante", "AF Pro n'est pas lié à Air France ni à Pilotest."],
] as const;

const FAQ = [
  ["AF Pro propose-t-il des tests psychotechniques ?", "Non. Pour t'entraîner, utilise Pilotest ou les outils de ton choix ; AF Pro t'aide à comprendre tes résultats et à organiser ta préparation."],
  ["Les indices de préparation prédisent-ils ma réussite ?", "Non. Les indices PSY0 et PSY1 résument tes Stanines par étape. L'indice PSY2 combine ton niveau d'anglais estimé et ton temps actif sur les fiches PSY2. Ce sont des repères d'entraînement, pas des probabilités de réussite."],
  ["Faut-il télécharger AF Pro sur l'App Store ?", "Non. AF Pro s'installe directement depuis ton navigateur, en quelques secondes, et s'ouvre ensuite comme une appli depuis ton écran d'accueil."],
  ["Puis-je résilier quand je veux ?", "Oui, depuis ton profil, en quelques clics. Premium reste ouvert jusqu'à la fin de la période payée."],
] as const;

function Section({ id, surTitre, titre, sousTitre, children }: { id?: string; surTitre?: string; titre: string; sousTitre?: string; children: ReactNode }) {
  return (
    <section id={id} className="flex scroll-mt-6 flex-col gap-8 border-t border-filet pt-12">
      <Apparition className="flex max-w-2xl flex-col gap-3">
        {surTitre ? <p className="text-xs font-semibold tracking-wider text-ocre uppercase">{surTitre}</p> : null}
        <h2 className="font-serif text-3xl font-medium leading-tight sm:text-[2.6rem]">{titre}</h2>
        {sousTitre ? <p className="text-base leading-7 text-doux sm:text-lg sm:leading-8">{sousTitre}</p> : null}
      </Apparition>
      <Apparition delai={120}>{children}</Apparition>
    </section>
  );
}


// Délai d'entrée en cascade des éléments du haut de page (joué juste après l'intro cockpit).
const entree = (ms: number) => ({ style: { animationDelay: `${ms}ms` } });

export default async function Decouvrir() {
  const prix = await prixAffiches();
  return (
    <div className="flex flex-col gap-16">
      {/* En-tête cinématique : le script tourne avant React pour éviter tout clignotement. */}
      <script dangerouslySetInnerHTML={{ __html: SCRIPT_INTRO }} />
      <CinematiqueAccueil>
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-5 pt-40 pb-20 md:px-8 md:pb-24">
          <p {...entree(0)} className="entree-hero self-start rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wider text-jaune uppercase backdrop-blur-md">
            Préparation aux sélections Cadets
          </p>
          <h1 {...entree(120)} className="entree-hero max-w-3xl font-serif text-4xl font-medium leading-[1.1] sm:text-6xl">
            Prépare les sélections Cadets <span className="text-jaune">avec méthode.</span>
          </h1>
          <p {...entree(260)} className="entree-hero max-w-xl text-lg leading-8 text-white/80">
            Importe tes résultats Pilotest : AF Pro te dit quoi travailler. Des cours, de l&apos;anglais et de la culture
            aéro, avec leurs sources.
          </p>
          <div {...entree(380)} className="entree-hero flex flex-wrap gap-3">
            <Link href="/inscription" className="rounded-full bg-jaune px-6 py-3 text-base font-semibold text-encre shadow-[0_10px_30px_-10px_rgba(255,225,106,0.7)] hover:!text-encre hover:brightness-105">
              Créer un compte gratuit
            </Link>
            <a href="#visite" className="rounded-full border border-white/40 bg-white/10 px-6 py-3 text-base font-semibold text-white backdrop-blur-md hover:!text-white hover:bg-white/20">
              Voir l&apos;appli en action
            </a>
          </div>
          <p {...entree(480)} className="entree-hero text-sm text-white/70">
            Gratuit pour commencer · iPhone, Android et ordinateur ·{" "}
            <Link href="/demo" className="font-semibold text-white underline underline-offset-2 hover:!text-jaune">
              tester sans compte
            </Link>
          </p>
        </div>
      </CinematiqueAccueil>

      {/* Visite guidée */}
      <Section
        id="visite"
        surTitre="Visite guidée"
        titre="Fais le tour de l'appli en 30 secondes"
        sousTitre="Regarde la démo comme une vidéo. Touche le téléphone pour mettre en pause, ou choisis un chapitre."
      >
        <VisiteGuidee />
      </Section>

      {/* Installation */}
      <Section
        id="installer"
        surTitre="Installation · 30 secondes"
        titre="Installe AF Pro sur ton écran d'accueil"
        sousTitre="Pas d'App Store : AF Pro est un site web qui s'installe comme une appli, et s'ouvre ensuite en plein écran depuis son icône. Regarde comment faire."
      >
        <TutoInstallation />
      </Section>

      {/* Comment ça marche, piloté par le défilement */}
      <RecitDefilement />

      {/* Fonctions */}
      <Section surTitre="En bref" titre="Ce que tu peux faire avec AF Pro" sousTitre="Six choses, en une phrase chacune. Touche une carte pour en savoir plus.">
        <Fonctions />
      </Section>

      {/* Fiabilité */}
      <Section
        surTitre="Fiabilité"
        titre="Tu sais toujours d'où vient l'info"
        sousTitre="Sur les sélections, on lit de tout. Dans AF Pro, chaque fiche a un niveau de N1 à N4. Choisis-en un pour voir ce qu'il veut dire."
      >
        <Fiabilite />
      </Section>

      {/* Formules */}
      <Section titre="Gratuit pour commencer" sousTitre={`Ton suivi reste gratuit. Premium ouvre tous les cours, avec ${ESSAI_JOURS} jours d'essai pour un premier abonnement.`}>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-4 rounded-xl border border-filet p-6">
            <div className="flex items-baseline justify-between">
              <h3 className="font-serif text-2xl font-medium">Gratuit</h3>
              <span className="font-serif text-3xl">0 €</span>
            </div>
            <ul className="flex flex-col gap-2 text-sm leading-6">
              {GRATUIT.map((x) => (
                <li key={x} className="flex gap-2">
                  <span aria-hidden className="text-vert">✓</span>
                  {x}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-4 rounded-xl border-2 border-encre bg-carte p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-serif text-2xl font-medium">Premium</h3>
              {prix ? <PrixPremium mensuel={formaterPrix(prix.mensuel)} annuel={formaterPrix(prix.annuel)} /> : null}
            </div>
            <ul className="flex flex-col gap-2 text-sm leading-6">
              {PREMIUM.map((x) => (
                <li key={x} className="flex gap-2">
                  <span aria-hidden className="text-vert">✓</span>
                  {x}
                </li>
              ))}
            </ul>
            <Link href="/tarifs" className="mt-auto self-start text-sm font-semibold text-vert underline underline-offset-2">
              Voir les tarifs en détail
            </Link>
          </div>
        </div>
      </Section>

      {/* Questions */}
      <Section titre="Questions fréquentes">
        <div className="flex max-w-3xl flex-col gap-3">
          {FAQ.map(([q, r]) => (
            <details key={q} className="group rounded-xl border border-filet bg-carte p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold">
                {q}
                <span aria-hidden className="text-xl text-doux transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 text-base leading-7 text-doux">{r}</p>
            </details>
          ))}
        </div>
      </Section>

      {/* Appel final */}
      <Apparition>
      <section className="relative isolate flex flex-col items-start gap-5 overflow-hidden rounded-2xl bg-encre p-8 text-sur-encre sm:p-12">
        <span aria-hidden className="pointer-events-none absolute -z-10 -top-16 -right-16 size-56 rounded-full bg-bleu/40 blur-2xl" />
        <span aria-hidden className="pointer-events-none absolute -z-10 -bottom-20 left-1/3 size-48 rounded-full bg-jaune/20 blur-2xl" />
        <h2 className="font-serif text-3xl font-medium leading-tight sm:text-4xl">Ta préparation commence aujourd&apos;hui.</h2>
        <p className="max-w-xl text-base leading-7 opacity-80">Crée ton compte en une minute, puis ajoute AF Pro à ton écran d&apos;accueil.</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/inscription" className="rounded-full bg-sur-encre px-6 py-3 text-base font-semibold text-encre">
            Créer un compte gratuit
          </Link>
          <Link href="/installer" className="rounded-full border border-sur-encre/60 px-6 py-3 text-base font-semibold">
            Comment l&apos;installer
          </Link>
        </div>
      </section>
      </Apparition>

      {/* Bon à savoir */}
      <section aria-labelledby="bon-a-savoir" className="flex flex-col gap-4 border-t border-filet pt-8">
        <h2 id="bon-a-savoir" className="text-xs font-semibold tracking-wider text-doux uppercase">
          Bon à savoir
        </h2>
        <dl className="grid gap-x-8 gap-y-4 text-sm leading-6 sm:grid-cols-2 lg:grid-cols-3">
          {GARANTIES.map(([titre, texte]) => (
            <div key={titre} className="flex flex-col">
              <dt className="font-semibold">{titre}</dt>
              <dd className="text-doux">{texte}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
