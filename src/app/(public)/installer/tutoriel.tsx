"use client";

import Link from "next/link";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import { EcranAndroid, EcranIphone, EcranOrdinateur } from "@/components/vitrine/ecrans";
import { Telephone } from "@/components/vitrine/telephone";

type Appareil = "iphone" | "android" | "ordinateur";
const ONGLETS: { id: Appareil; nom: string; navigateur: string }[] = [
  { id: "iphone", nom: "iPhone", navigateur: "avec Safari" },
  { id: "android", nom: "Android", navigateur: "avec Chrome" },
  { id: "ordinateur", nom: "Ordinateur", navigateur: "Chrome, Edge ou Safari" },
];

// Lecture de l'appareil, côté navigateur seulement (le serveur ne le connaît pas).
const rien = () => () => {};
function detecter(): string {
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const appareil: Appareil = ios ? "iphone" : /Android/.test(ua) ? "android" : "ordinateur";
  const installee =
    window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
  const dansUneAppli = /Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|Snapchat|LinkedInApp|Line\//.test(ua);
  return `${appareil}|${installee ? 1 : 0}|${dansUneAppli ? 1 : 0}`;
}

export type Etape = { titre: string; texte: ReactNode };

export const etapesIphone = (adresse: string): Etape[] => [
  { titre: "Ouvre MyCadet dans Safari", texte: <>Va sur <strong>{adresse}</strong> avec Safari, le navigateur de l&apos;iPhone (l&apos;icône de boussole bleue).</> },
  {
    titre: "Touche le bouton Partager",
    texte: (
      <>
        C&apos;est le carré avec une flèche vers le haut, près de la barre d&apos;adresse. Sur les iPhone récents, il peut être
        rangé derrière le bouton <strong>⋯</strong> à côté de l&apos;adresse.
      </>
    ),
  },
  { titre: "Choisis « Sur l'écran d'accueil »", texte: "Fais défiler la liste vers le bas si tu ne le vois pas tout de suite." },
  {
    titre: "Touche « Ajouter »",
    texte: "En haut à droite. Garde le nom « MyCadet ». Si une option pour l'ouvrir comme une app web apparaît, laisse-la activée.",
  },
  { titre: "C'est installé", texte: "Ouvre MyCadet depuis sa nouvelle icône : l'appli s'affiche en plein écran, sans barre d'adresse." },
];

export const etapesAndroid = (adresse: string): Etape[] => [
  { titre: "Ouvre MyCadet dans Chrome", texte: <>Va sur <strong>{adresse}</strong> avec Google Chrome.</> },
  { titre: "Touche le menu ⋮", texte: "Les trois points, en haut à droite de l'écran." },
  {
    titre: "Choisis « Ajouter à l'écran d'accueil »",
    texte: "Selon ta version de Chrome, l'option peut s'appeler « Installer l'application ».",
  },
  { titre: "Confirme avec « Installer »", texte: "Ou « Ajouter », selon ton téléphone." },
  { titre: "C'est installé", texte: "L'icône MyCadet est sur ton écran d'accueil et dans la liste de tes applis." },
];

function Etapes({ etapes, ecran }: { etapes: Etape[]; ecran: (n: number) => ReactNode }) {
  return (
    <ol className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      {etapes.map((e, i) => (
        <li key={e.titre} className="flex flex-col items-center gap-4 text-center">
          <Telephone largeur={190} ratio="9 / 15">{ecran(i + 1)}</Telephone>
          <div className="flex max-w-xs flex-col gap-1.5">
            <span className="mx-auto flex size-7 items-center justify-center rounded-full bg-encre font-mono text-xs font-semibold text-sur-encre">
              {i + 1}
            </span>
            <h3 className="font-serif text-xl font-medium">{e.titre}</h3>
            <p className="text-sm leading-6 text-doux">{e.texte}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function Ordinateur({ adresse }: { adresse: string }) {
  return (
    <div className="grid items-start gap-8 md:grid-cols-2">
      <EcranOrdinateur adresse={adresse} />
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h3 className="font-serif text-xl font-medium">Chrome ou Edge (Windows, Mac)</h3>
          <ol className="flex list-decimal flex-col gap-1.5 pl-5 text-sm leading-6 text-doux">
            <li>
              Ouvre <strong className="text-encre">{adresse}</strong>.
            </li>
            <li>Clique sur l&apos;icône d&apos;installation, à droite de la barre d&apos;adresse (un écran avec une flèche).</li>
            <li>Clique sur « Installer ».</li>
          </ol>
          <p className="text-sm leading-6 text-doux">
            Tu ne vois pas l&apos;icône ? Ouvre le menu ⋮ et cherche l&apos;option « Installer… » : son emplacement varie selon la
            version du navigateur.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <h3 className="font-serif text-xl font-medium">Safari sur Mac</h3>
          <ol className="flex list-decimal flex-col gap-1.5 pl-5 text-sm leading-6 text-doux">
            <li>
              Ouvre <strong className="text-encre">{adresse}</strong>.
            </li>
            <li>Dans la barre des menus, choisis Fichier, puis « Ajouter au Dock ».</li>
            <li>Clique sur « Ajouter ».</li>
          </ol>
        </div>
        <p className="text-sm leading-6 text-doux">Firefox ne permet pas toujours d&apos;installer une appli web : utilise plutôt Chrome, Edge ou Safari.</p>
      </div>
    </div>
  );
}

const PROBLEMES = [
  [
    "Je ne trouve pas l'option pour l'ajouter",
    "Tu as peut-être ouvert le lien depuis Instagram, TikTok, Messenger ou une autre appli. Touche ⋯ ou le bouton de partage, puis « Ouvrir dans Safari » (ou « Ouvrir dans le navigateur »), et recommence.",
  ],
  ["Faut-il passer par l'App Store ?", "Non. MyCadet s'installe depuis le navigateur, ne prend presque pas de place et se met à jour toute seule."],
  ["On me demande de me reconnecter", "C'est normal la première fois : l'appli installée peut garder sa propre session. Connecte-toi une fois depuis l'icône."],
  ["L'icône affiche un ancien logo", "Supprime l'icône (appui long, puis « Supprimer »), puis ajoute MyCadet de nouveau à l'écran d'accueil."],
  ["Comment la désinstaller ?", "Appuie longuement sur l'icône MyCadet, puis touche « Supprimer ». Ton compte et tes données ne sont pas touchés."],
] as const;

export function Tutoriel({ adresse }: { adresse: string }) {
  const lu = useSyncExternalStore(rien, detecter, () => null);
  const [detecte, installee, dansUneAppli] = lu ? (lu.split("|") as [Appareil, string, string]) : [null, "0", "0"];
  const [choix, setChoix] = useState<Appareil | null>(null);
  const actif: Appareil = choix ?? detecte ?? "iphone";

  return (
    <div className="flex flex-col gap-10">
      {installee === "1" ? (
        <p className="rounded-xl border border-vert bg-carte p-4 text-base">
          MyCadet est déjà installée sur cet appareil : tu l&apos;utilises en ce moment comme une appli.{" "}
          <Link href="/" className="font-semibold text-vert underline underline-offset-2">
            Ouvrir mon carnet
          </Link>
        </p>
      ) : null}
      {dansUneAppli === "1" ? (
        <p className="rounded-xl border border-ocre bg-carte p-4 text-base">
          Tu es dans l&apos;aperçu d&apos;une autre appli. Ouvre d&apos;abord cette page dans {detecte === "iphone" ? "Safari" : "ton navigateur"} :
          touche ⋯ ou le bouton de partage, puis « Ouvrir dans {detecte === "iphone" ? "Safari" : "le navigateur"} ».
        </p>
      ) : null}

      <div role="tablist" aria-label="Ton appareil" className="flex gap-1 self-start rounded-full border border-filet bg-carte p-1">
        {ONGLETS.map((o) => (
          <button
            key={o.id}
            type="button"
            role="tab"
            id={`onglet-${o.id}`}
            aria-selected={actif === o.id}
            aria-controls={`panneau-${o.id}`}
            onClick={() => setChoix(o.id)}
            className="rounded-full px-4 py-2 text-sm font-semibold text-doux aria-selected:bg-encre aria-selected:text-sur-encre"
          >
            {o.nom}
          </button>
        ))}
      </div>

      {ONGLETS.map((o) =>
        o.id === actif ? (
          <section key={o.id} role="tabpanel" id={`panneau-${o.id}`} aria-labelledby={`onglet-${o.id}`} className="flex flex-col gap-8">
            <p className="text-sm text-doux">
              {o.nom}, {o.navigateur}
              {detecte === o.id ? " · c'est ton appareil" : ""}
            </p>
            {o.id === "iphone" ? (
              <Etapes etapes={etapesIphone(adresse)} ecran={(n) => <EcranIphone etape={n} adresse={adresse} />} />
            ) : o.id === "android" ? (
              <Etapes etapes={etapesAndroid(adresse)} ecran={(n) => <EcranAndroid etape={n} adresse={adresse} />} />
            ) : (
              <Ordinateur adresse={adresse} />
            )}
          </section>
        ) : null,
      )}

      <section className="flex flex-col gap-4 border-t border-filet pt-10">
        <h2 className="font-serif text-3xl font-medium">Un souci ?</h2>
        <div className="flex max-w-3xl flex-col gap-3">
          {PROBLEMES.map(([q, r]) => (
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
      </section>
    </div>
  );
}
