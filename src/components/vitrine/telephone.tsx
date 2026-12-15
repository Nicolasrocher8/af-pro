import type { ReactNode } from "react";

/** Cadre d'iPhone dessiné, pour montrer l'appli ou une étape du tutoriel. Purement illustratif. */
export function Telephone({
  children,
  largeur = 260,
  legende,
  ratio = "9 / 19.5",
}: {
  children: ReactNode;
  largeur?: number;
  legende?: string;
  ratio?: string;
}) {
  return (
    <figure className="flex flex-col items-center gap-2" style={{ width: largeur }}>
      <div
        aria-hidden
        className="relative w-full overflow-hidden rounded-[2.6rem] border-[7px] border-[#0d0f13] bg-papier ring-1 ring-filet shadow-[0_24px_60px_-20px_rgba(10,15,30,0.45)]"
        style={{ aspectRatio: ratio }}
      >
        <div className="absolute top-2 left-1/2 z-10 h-[18px] w-[30%] -translate-x-1/2 rounded-full bg-[#0d0f13]" />
        <div className="flex h-full flex-col">{children}</div>
      </div>
      {legende ? <figcaption className="text-center text-xs leading-5 text-doux">{legende}</figcaption> : null}
    </figure>
  );
}

/** Le carnet, avec des données d'exemple (aucun vrai candidat). */
export function CarnetExemple() {
  const aptitudes: [string, number][] = [
    ["Vision spatiale", 7],
    ["Attention et vitesse", 6],
    ["Raisonnement numérique", 5],
    ["Mémoire de travail", 3],
  ];
  const couleur = (i: number) => (i < 3 ? "bg-stanine-bas" : i < 6 ? "bg-stanine-moyen" : "bg-stanine-haut");
  return (
    <div className="flex h-full flex-col gap-2.5 px-3.5 pt-9 pb-3 text-encre">
      <div className="flex items-center gap-1.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logos/logo-clair.png" alt="" width={16} height={16} className="logo-clair rounded-[22%]" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logos/logo-sombre.png" alt="" width={16} height={16} className="logo-sombre rounded-[22%]" />
        <span className="font-serif text-[13px] font-medium">AF Pro</span>
      </div>
      <p className="font-serif text-[22px] leading-tight font-medium">Salut Léa</p>
      <div className="flex flex-col gap-1 rounded-lg border border-filet bg-carte p-2.5">
        <span className="text-[8px] font-semibold tracking-wider text-ocre uppercase">Séance du jour</span>
        <span className="font-serif text-[12px] leading-snug">15 min : Calcul mental, Cubes 2D/3D</span>
      </div>
      <div className="flex flex-col gap-2 rounded-lg border border-filet bg-carte p-2.5">
        <span className="font-serif text-[12px]">Préparation par étape</span>
        <div className="grid grid-cols-3 gap-1.5">
          {[["PSY0", 72], ["PSY1", 64], ["PSY2", 58]].map(([etape, valeur]) => (
            <div key={etape} className="flex flex-col gap-1 rounded-md border border-filet p-1.5">
              <span className="text-[8px] font-semibold tracking-wider text-ocre uppercase">{etape}</span>
              <span className="font-mono text-[17px] font-semibold leading-none">
                {valeur}<span className="ml-0.5 text-[8px] font-normal text-doux">/100</span>
              </span>
              <div className="h-1 rounded-full bg-filet">
                <div className="h-1 rounded-full bg-vert" style={{ width: `${valeur}%` }} />
              </div>
            </div>
          ))}
        </div>
        <span className="text-[7px] text-doux">Indices d&apos;entraînement · pas des probabilités</span>
      </div>
      <div className="flex flex-col gap-1.5 rounded-lg border border-filet bg-carte p-2.5">
        <span className="font-serif text-[12px]">Par aptitude</span>
        {aptitudes.map(([nom, v]) => (
          <div key={nom} className="flex items-center justify-between gap-2">
            <span className="truncate text-[9px]">{nom}</span>
            <span className="flex items-center gap-1">
              <span className="flex gap-[1.5px]">
                {Array.from({ length: 9 }, (_, i) => (
                  <span key={i} className={`h-[7px] w-[3px] rounded-[1px] ${i < v ? couleur(i) : "bg-filet"}`} />
                ))}
              </span>
              <span className="font-mono text-[8px] font-semibold">{v}</span>
            </span>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="flex flex-col gap-0.5 rounded-lg border border-filet bg-carte p-2">
          <span className="text-[8px] font-semibold tracking-wider text-ocre uppercase">Cette semaine</span>
          <span className="font-serif text-[15px] leading-tight">2 / 4</span>
          <span className="text-[8px] text-doux">séances faites</span>
        </div>
        <div className="flex flex-col gap-0.5 rounded-lg border border-filet bg-carte p-2">
          <span className="text-[8px] font-semibold tracking-wider text-ocre uppercase">Anglais</span>
          <span className="font-serif text-[15px] leading-tight">B2</span>
          <span className="text-[8px] text-doux">niveau estimé</span>
        </div>
      </div>
      <div className="mt-auto grid grid-cols-5 border-t border-filet pt-1.5 text-center text-[7px] text-doux">
        <span className="font-semibold text-encre">Carnet</span>
        <span>Résultats</span>
        <span>Cours</span>
        <span>Anglais</span>
        <span>Profil</span>
      </div>
    </div>
  );
}
