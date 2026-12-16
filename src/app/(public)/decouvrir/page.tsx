import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { IconeBarres, IconeBoussole, IconeBulle, IconeCalendrier, IconeImport, IconeLivre, IconeSource } from "@/components/vitrine/icones";
import { Apparition } from "@/components/vitrine/apparition";
import { CinematiqueAccueil } from "@/components/vitrine/cinematique-accueil";
import { SCRIPT_INTRO } from "@/components/vitrine/intro-cockpit-script";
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

const FONCTIONS: { icone: ReactNode; titre: string; texte: string }[] = [
  {
    icone: <IconeImport />,
    titre: "Tes résultats Pilotest, enfin lisibles",
    texte: "Importe le fichier que Pilotest te laisse exporter. AF Pro classe tes tentatives par épreuve et par aptitude. Il ne demande jamais ton mot de passe Pilotest.",
  },
  {
    icone: <IconeBarres />,
    titre: "Ta progression, aptitude par aptitude",
    texte: "Médiane de tes dernières Stanines, tendance, épreuves pas encore travaillées : tu vois d'un coup d'œil où tu en es.",
  },
  {
    icone: <IconeCalendrier />,
    titre: "Tes priorités de la semaine",
    texte: "Des séances de 10 à 25 minutes, au rythme que tu choisis. Pas d'horaire imposé, pas de reproche si tu sautes une semaine.",
  },
  {
    icone: <IconeLivre />,
    titre: "Des cours sur PSY0, PSY1 et PSY2",
    texte: "Le déroulé des étapes, des méthodes par aptitude, l'entretien et la gestion du stress.",
  },
  {
    icone: <IconeBulle />,
    titre: "L'anglais de l'aviation",
    texte: "Test de niveau, vocabulaire en révisions espacées, écoute et expression orale.",
  },
  {
    icone: <IconeBoussole />,
    titre: "La culture aéronautique",
    texte: "Instruments, météo, espaces aériens, histoire : des fiches courtes et un quiz corrigé.",
  },
];

const GARANTIES = [
  "Jamais ton mot de passe Pilotest",
  "Sources affichées, de N1 à N4",
  "Données hébergées dans l'UE",
  "Sans engagement",
] as const;

const NIVEAUX = [
  ["N1", "Fait officiel ou documenté", "border-vert"],
  ["N2", "Témoignage direct de candidat", "border-ocre"],
  ["N3", "Consensus des communautés", "border-ocre"],
  ["N4", "Hypothèse ou interprétation", "border-filet"],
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
            AF Pro transforme tes résultats Pilotest en priorités claires, et t&apos;accompagne sur les cours, l&apos;anglais
            et la culture aéronautique. Sans promesse de réussite : avec des sources.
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

      {/* Garanties */}
      <ul {...entree(600)} className="entree-hero grid grid-cols-2 gap-3 sm:grid-cols-4">
        {GARANTIES.map((g) => (
          <li key={g} className="flex items-center gap-2.5 rounded-[1.2rem] border border-filet bg-carte/70 px-4 py-3 text-sm leading-5 font-semibold">
            <span aria-hidden className="shrink-0 text-bleu">
              <IconeSource />
            </span>
            {g}
          </li>
        ))}
      </ul>

      {/* Visite guidée */}
      <Section
        id="visite"
        surTitre="Visite guidée"
        titre="Fais le tour de l'appli en 30 secondes"
        sousTitre="Touche un écran pour voir ce qu'il contient. Tout ce que tu vois ici est un exemple, avec un candidat fictif."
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
      <Section surTitre="Fonctions" titre="Toute ta préparation, au même endroit" sousTitre="Ce qu'AF Pro fait pour toi, de l'import de tes résultats aux cours.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FONCTIONS.map((f) => (
            <div key={f.titre} className="flex flex-col gap-3 rounded-xl border border-filet bg-carte p-5 transition duration-300 hover:-translate-y-1 hover:border-encre/40 hover:shadow-[0_18px_40px_-28px_rgba(29,29,50,0.5)]">
              <span className="flex size-10 items-center justify-center rounded-lg bg-surligneur text-vert">{f.icone}</span>
              <h3 className="font-serif text-xl font-medium leading-snug">{f.titre}</h3>
              <p className="text-sm leading-6 text-doux">{f.texte}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* Fiabilité */}
      <Section
        titre="Des informations dont tu connais la source"
        sousTitre="Sur les sélections, on lit de tout. Dans AF Pro, chaque fiche affiche sa source, sa date et son niveau de fiabilité. Un témoignage n'est jamais présenté comme officiel."
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {NIVEAUX.map(([n, nom, bord]) => (
            <div key={n} className={`flex items-center gap-3 rounded-xl border-l-4 bg-carte p-4 ${bord}`}>
              <span className="text-vert">
                <IconeSource />
              </span>
              <span className="flex flex-col">
                <span className="font-mono text-sm font-semibold">{n}</span>
                <span className="text-sm text-doux">{nom}</span>
              </span>
            </div>
          ))}
        </div>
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
              {prix ? (
                <span className="flex flex-col items-end">
                  <span className="font-serif text-3xl">{formaterPrix(prix.mensuel)}</span>
                  <span className="text-xs text-doux">par mois, ou {formaterPrix(prix.annuel)} par an</span>
                </span>
              ) : null}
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
    </div>
  );
}
