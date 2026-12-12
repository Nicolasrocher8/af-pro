import type { ReactNode } from "react";

// Écrans simplifiés pour le tutoriel d'installation. L'élément à toucher est entouré en orange.
const cible = "rounded-md ring-2 ring-ocre ring-offset-2 ring-offset-papier animate-[pulse_2s_ease-in-out_infinite]";

const IconeAFPro = ({ taille = 34 }: { taille?: number }) => (
  <>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src="/icones/clair-180.png" alt="" width={taille} height={taille} className="logo-clair rounded-[22%]" />
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src="/icones/sombre-180.png" alt="" width={taille} height={taille} className="logo-sombre rounded-[22%]" />
  </>
);

const PageFloue = () => (
  <div className="flex flex-1 flex-col gap-2 px-3 pt-9">
    <div className="h-3 w-16 rounded bg-filet" />
    <div className="h-5 w-32 rounded bg-filet" />
    <div className="h-16 rounded-lg bg-filet/60" />
    <div className="h-10 rounded-lg bg-filet/40" />
    <div className="h-10 rounded-lg bg-filet/40" />
  </div>
);

const Partager = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
    <path d="M12 3v12M8 7l4-4 4 4" />
    <path d="M6 11H5v10h14V11h-1" />
  </svg>
);

const Feuille = ({ lignes, active }: { lignes: string[]; active: number }) => (
  <div className="flex flex-col gap-1 rounded-t-2xl border-t border-filet bg-carte px-3 pt-3 pb-4">
    {lignes.map((l, i) => (
      <div key={l} className={`flex items-center justify-between rounded-md px-2 py-1.5 text-[10px] ${i === active ? cible : ""}`}>
        {l}
        <span className="size-3 rounded-sm bg-filet" />
      </div>
    ))}
  </div>
);

/** Barre d'adresse de Safari (en bas) ou de Chrome (en haut). */
const Barre = ({ adresse, children }: { adresse: string; children?: ReactNode }) => (
  <div className="flex items-center gap-2 border-t border-filet bg-carte px-3 py-2">
    <div className="flex-1 truncate rounded-full bg-filet/60 px-3 py-1 text-center text-[9px] text-doux">{adresse}</div>
    {children}
  </div>
);

export function EcranIphone({ etape, adresse }: { etape: number; adresse: string }) {
  if (etape === 1)
    return (
      <>
        <PageFloue />
        <Barre adresse={adresse} />
      </>
    );
  if (etape === 2)
    return (
      <>
        <PageFloue />
        <Barre adresse={adresse}>
          <span className={`p-1 text-vert ${cible}`}>
            <Partager />
          </span>
        </Barre>
      </>
    );
  if (etape === 3)
    return (
      <>
        <div className="flex-1 bg-filet/30" />
        <Feuille lignes={["Copier", "Ajouter aux favoris", "Sur l'écran d'accueil", "Imprimer"]} active={2} />
      </>
    );
  if (etape === 4)
    return (
      <div className="flex flex-1 flex-col bg-carte pt-8">
        <div className="flex items-center justify-between px-3 py-2 text-[10px]">
          <span className="text-vert">Annuler</span>
          <span className="font-semibold">Écran d&apos;accueil</span>
          <span className={`px-1 font-semibold text-vert ${cible}`}>Ajouter</span>
        </div>
        <div className="mx-3 mt-2 flex items-center gap-2 rounded-lg bg-papier p-2">
          <IconeAFPro taille={30} />
          <span className="flex flex-col text-[10px]">
            <span className="font-semibold">AF Pro</span>
            <span className="text-doux">{adresse}</span>
          </span>
        </div>
      </div>
    );
  return <Accueil />;
}

export function EcranAndroid({ etape, adresse }: { etape: number; adresse: string }) {
  const haut = (menuActif: boolean) => (
    <div className="flex items-center gap-2 border-b border-filet bg-carte px-3 pt-7 pb-2">
      <div className="flex-1 truncate rounded-full bg-filet/60 px-3 py-1 text-[9px] text-doux">{adresse}</div>
      <span className={`px-1 text-base leading-none font-bold ${menuActif ? cible : ""}`}>⋮</span>
    </div>
  );
  if (etape === 1)
    return (
      <>
        {haut(false)}
        <PageFloue />
      </>
    );
  if (etape === 2)
    return (
      <>
        {haut(true)}
        <PageFloue />
      </>
    );
  if (etape === 3)
    return (
      <>
        {haut(false)}
        <div className="relative flex-1">
          <div className="absolute top-1 right-2 flex w-[75%] flex-col gap-0.5 rounded-lg border border-filet bg-carte p-2 shadow-lg">
            {["Nouvel onglet", "Historique", "Ajouter à l'écran d'accueil", "Paramètres"].map((l, i) => (
              <span key={l} className={`rounded px-2 py-1.5 text-[10px] ${i === 2 ? cible : ""}`}>
                {l}
              </span>
            ))}
          </div>
        </div>
      </>
    );
  if (etape === 4)
    return (
      <div className="flex flex-1 items-center justify-center bg-filet/40 px-4">
        <div className="flex w-full flex-col gap-3 rounded-2xl bg-carte p-4">
          <span className="text-[11px] font-semibold">Installer l&apos;application</span>
          <div className="flex items-center gap-2">
            <IconeAFPro taille={28} />
            <span className="text-[10px]">AF Pro</span>
          </div>
          <div className="flex justify-end gap-3 text-[10px] font-semibold text-vert">
            <span>Annuler</span>
            <span className={`px-1 ${cible}`}>Installer</span>
          </div>
        </div>
      </div>
    );
  return <Accueil />;
}

function Accueil() {
  return (
    <div className="grid flex-1 grid-cols-4 content-start gap-x-2 gap-y-4 bg-gradient-to-b from-filet/50 to-filet/10 px-3 pt-12">
      {Array.from({ length: 11 }, (_, i) => (
        <span key={i} className="mx-auto size-[34px] rounded-[22%] bg-filet" />
      ))}
      <span className={`mx-auto flex flex-col items-center gap-1 rounded-[22%] ${cible}`}>
        <IconeAFPro />
      </span>
    </div>
  );
}

/** Fenêtre de navigateur d'ordinateur, avec l'icône d'installation dans la barre d'adresse. */
export function EcranOrdinateur({ adresse }: { adresse: string }) {
  return (
    <div aria-hidden className="w-full max-w-md overflow-hidden rounded-xl border border-filet bg-carte shadow-lg">
      <div className="flex items-center gap-1.5 border-b border-filet px-3 py-2">
        <span className="size-2.5 rounded-full bg-filet" />
        <span className="size-2.5 rounded-full bg-filet" />
        <span className="size-2.5 rounded-full bg-filet" />
        <div className="ml-3 flex flex-1 items-center justify-between rounded-full bg-filet/60 px-3 py-1 text-[10px] text-doux">
          {adresse}
          <span className={`px-1 text-vert ${cible}`}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <rect x="3" y="4" width="18" height="13" rx="2" />
              <path d="M12 8v6M9 11l3 3 3-3M8 21h8" />
            </svg>
          </span>
        </div>
      </div>
      <div className="flex flex-col gap-2 p-4">
        <div className="h-4 w-40 rounded bg-filet" />
        <div className="h-20 rounded-lg bg-filet/50" />
      </div>
    </div>
  );
}
