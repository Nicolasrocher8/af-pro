import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { IconeBarres, IconeBoussole, IconeBulle, IconeCalendrier, IconeImport, IconeLivre, IconeSource } from "@/components/vitrine/icones";
import { CarnetExemple, Telephone } from "@/components/vitrine/telephone";
import { GRATUIT, PREMIUM } from "@/lib/offre";
import { ESSAI_JOURS, formaterPrix, prixAffiches } from "@/lib/stripe/serveur";

export const metadata: Metadata = {
  title: "Préparer les sélections Cadets avec méthode",
  description:
    "AF Pro analyse tes résultats Pilotest, te donne tes priorités de la semaine et des cours sourcés. Application indépendante, sans lien avec Air France.",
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

const ETAPES = [
  ["Crée ton compte", "Gratuit, avec ton e-mail ou ton compte Google. Pas de carte bancaire."],
  ["Importe tes résultats", "Exporte ton historique depuis Pilotest et dépose le fichier dans AF Pro."],
  ["Suis tes priorités", "Ton carnet te dit quoi travailler cette semaine, et pourquoi."],
] as const;

const NIVEAUX = [
  ["N1", "Fait officiel ou documenté", "border-vert"],
  ["N2", "Témoignage direct de candidat", "border-ocre"],
  ["N3", "Consensus des communautés", "border-ocre"],
  ["N4", "Hypothèse ou interprétation", "border-filet"],
] as const;

const FAQ = [
  ["AF Pro propose-t-il des tests psychotechniques ?", "Non. Pour t'entraîner, utilise Pilotest ou les outils de ton choix ; AF Pro t'aide à comprendre tes résultats et à organiser ta préparation."],
  ["AF Pro est-il lié à Air France ?", "Non. AF Pro est une application indépendante, ni affiliée à Air France, ni approuvée par Air France. Les informations officielles qu'il cite viennent des pages publiques d'Air France, avec leur date."],
  ["Les indices de préparation prédisent-ils ma réussite ?", "Non. Les indices PSY0 et PSY1 résument tes Stanines par étape. L'indice PSY2 combine ton niveau d'anglais estimé et ton temps actif sur les fiches PSY2. Ce sont des repères d'entraînement, pas des probabilités de réussite."],
  ["Faut-il télécharger AF Pro sur l'App Store ?", "Non. AF Pro s'installe directement depuis ton navigateur, en quelques secondes, et s'ouvre ensuite comme une appli depuis ton écran d'accueil."],
  ["Puis-je résilier quand je veux ?", "Oui, depuis ton profil, en quelques clics. Premium reste ouvert jusqu'à la fin de la période payée."],
] as const;

function Section({ titre, sousTitre, children }: { titre: string; sousTitre?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-6 border-t border-filet pt-10">
      <div className="flex max-w-2xl flex-col gap-2">
        <h2 className="font-serif text-3xl font-medium leading-tight sm:text-4xl">{titre}</h2>
        {sousTitre ? <p className="text-base leading-7 text-doux">{sousTitre}</p> : null}
      </div>
      {children}
    </section>
  );
}

const BOUTON_PLEIN = "rounded-full bg-encre px-6 py-3 text-base font-semibold text-sur-encre";
const BOUTON_CONTOUR = "rounded-full border border-encre px-6 py-3 text-base font-semibold";

export default async function Decouvrir() {
  const prix = await prixAffiches();
  return (
    <div className="flex flex-col gap-16">
      {/* En-tête */}
      <section className="grid items-center gap-10 md:grid-cols-[1fr_auto]">
        <div className="flex flex-col gap-6">
          <p className="text-xs font-semibold tracking-wider text-ocre uppercase">Sélections Cadets · préparation indépendante</p>
          <h1 className="font-serif text-4xl font-medium leading-[1.1] sm:text-6xl">Prépare les sélections Cadets avec méthode.</h1>
          <p className="max-w-xl text-lg leading-8 text-doux">
            AF Pro transforme tes résultats Pilotest en priorités claires, et t&apos;accompagne sur les cours, l&apos;anglais
            et la culture aéronautique. Sans promesse de réussite : avec des sources.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/inscription" className={BOUTON_PLEIN}>
              Créer un compte gratuit
            </Link>
            <Link href="/installer" className={BOUTON_CONTOUR}>
              Installer l&apos;appli
            </Link>
          </div>
          <p className="text-sm text-doux">Gratuit pour commencer · sur iPhone, Android et ordinateur · sans App Store</p>
        </div>
        <div className="flex justify-center md:pr-6">
          <Telephone legende="Données d'exemple">
            <CarnetExemple />
          </Telephone>
        </div>
      </section>

      {/* Fonctions */}
      <Section titre="Toute ta préparation, au même endroit" sousTitre="Ce qu'AF Pro fait pour toi, de l'import de tes résultats aux cours.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FONCTIONS.map((f) => (
            <div key={f.titre} className="flex flex-col gap-3 rounded-xl border border-filet bg-carte p-5">
              <span className="flex size-10 items-center justify-center rounded-lg bg-surligneur text-vert">{f.icone}</span>
              <h3 className="font-serif text-xl font-medium leading-snug">{f.titre}</h3>
              <p className="text-sm leading-6 text-doux">{f.texte}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* Étapes */}
      <Section titre="Comment ça marche">
        <ol className="grid gap-4 sm:grid-cols-3">
          {ETAPES.map(([titre, texte], i) => (
            <li key={titre} className="flex flex-col gap-2">
              <span className="font-mono text-sm font-semibold text-ocre">0{i + 1}</span>
              <h3 className="font-serif text-xl font-medium">{titre}</h3>
              <p className="text-sm leading-6 text-doux">{texte}</p>
            </li>
          ))}
        </ol>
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
      <section className="flex flex-col items-start gap-5 rounded-2xl bg-encre p-8 text-sur-encre sm:p-12">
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
    </div>
  );
}
