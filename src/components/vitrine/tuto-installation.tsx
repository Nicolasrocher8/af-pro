"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { etapesAndroid, etapesIphone } from "@/app/(public)/installer/tutoriel";
import { EcranAndroid, EcranIphone } from "@/components/vitrine/ecrans";
import { Telephone } from "@/components/vitrine/telephone";

// Tutoriel d'installation joué dans le téléphone de la page d'accueil. Les textes sont ceux de la page /installer.
type Appareil = "iphone" | "android";
const DUREE_ETAPE = 3200;
const ADRESSE_PAR_DEFAUT = "af-pro-three.vercel.app";

const rien = () => () => {};
const lireAdresse = () => window.location.host;
const lireAppareil = (): Appareil => (/Android/.test(navigator.userAgent) ? "android" : "iphone");

export function TutoInstallation() {
  const adresse = useSyncExternalStore(rien, lireAdresse, () => ADRESSE_PAR_DEFAUT);
  const detecte = useSyncExternalStore(rien, lireAppareil, () => "iphone" as Appareil);
  const [choix, setChoix] = useState<Appareil | null>(null);
  const appareil = choix ?? detecte;
  const [etape, setEtape] = useState(0);
  const [auto, setAuto] = useState(true);
  const [aLEcran, setALEcran] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const etapes = appareil === "iphone" ? etapesIphone(adresse) : etapesAndroid(adresse);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const element = ref.current;
    if (!element) return;
    const observateur = new IntersectionObserver(([e]) => setALEcran(e.isIntersecting), { threshold: 0.2 });
    observateur.observe(element);
    return () => observateur.disconnect();
  }, []);

  useEffect(() => {
    if (!auto || !aLEcran) return;
    const minuteur = window.setTimeout(() => setEtape((i) => (i + 1) % etapes.length), DUREE_ETAPE);
    return () => window.clearTimeout(minuteur);
  }, [auto, aLEcran, etape, etapes.length]);

  const choisirEtape = (i: number) => {
    setAuto(false);
    setEtape(i);
  };
  const choisirAppareil = (a: Appareil) => {
    setChoix(a);
    setEtape(0);
  };

  return (
    // Sur iPhone : choix de l'appareil, téléphone, puis étapes. Sur grand écran : téléphone à gauche.
    <div ref={ref} className="grid items-center gap-6 md:grid-cols-[auto_1fr] md:grid-rows-[auto_auto_1fr] md:gap-x-14 md:gap-y-5">
      <div className="row-start-2 flex justify-center md:col-start-1 md:row-span-3 md:row-start-1">
        <div className="relative">
          <span aria-hidden className="absolute inset-x-6 top-10 bottom-16 -z-10 rounded-full bg-cyan/50 blur-3xl" />
          <Telephone legende={`Sur ${appareil === "iphone" ? "iPhone, avec Safari" : "Android, avec Chrome"}`} largeur={250} ratio="9 / 16">
            <div key={`${appareil}-${etape}`} className="visite-ecran flex h-full flex-col">
              {appareil === "iphone" ? <EcranIphone etape={etape + 1} adresse={adresse} /> : <EcranAndroid etape={etape + 1} adresse={adresse} />}
            </div>
          </Telephone>
        </div>
      </div>

        <div role="tablist" aria-label="Ton téléphone" className="row-start-1 flex gap-1 justify-self-center md:col-start-2 md:self-end md:justify-self-start rounded-full border border-filet bg-carte p-1">
          {(["iphone", "android"] as const).map((a) => (
            <button
              key={a}
              type="button"
              role="tab"
              aria-selected={appareil === a}
              onClick={() => choisirAppareil(a)}
              className="rounded-full px-4 py-2 text-sm text-doux aria-selected:bg-encre aria-selected:text-sur-encre"
            >
              {a === "iphone" ? "iPhone" : "Android"}
            </button>
          ))}
        </div>

      <div className="flex min-w-0 flex-col gap-5 md:col-start-2 md:row-start-2 md:self-start">
        <ol className="flex flex-col gap-2" aria-live="polite">
          {etapes.map((e, i) => {
            const actif = i === etape;
            return (
              <li key={`${appareil}-${e.titre}`}>
                <button
                  type="button"
                  onClick={() => choisirEtape(i)}
                  aria-current={actif ? "step" : undefined}
                  className={`relative flex w-full items-start gap-3 overflow-hidden rounded-[1.3rem] border px-4 py-3 text-left transition-colors ${
                    actif ? "border-encre bg-carte" : "border-transparent hover:bg-carte/60"
                  }`}
                >
                  <span
                    className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full font-mono text-xs ${
                      actif ? "bg-bleu text-white" : i < etape ? "bg-encre text-sur-encre" : "border border-filet text-doux"
                    }`}
                  >
                    {i < etape ? "✓" : i + 1}
                  </span>
                  <span className="flex flex-col gap-1">
                    <span className={`text-sm font-semibold ${actif ? "" : "text-doux"}`}>{e.titre}</span>
                    {actif ? <span className="visite-texte text-sm leading-6 font-normal text-doux">{e.texte}</span> : null}
                  </span>
                  {actif && auto && aLEcran ? (
                    <span aria-hidden key={`barre-${appareil}-${etape}`} className="visite-progression absolute bottom-0 left-0 h-[3px] bg-bleu" style={{ animationDuration: `${DUREE_ETAPE}ms` }} />
                  ) : null}
                </button>
              </li>
            );
          })}
        </ol>

        <Link href="/installer" className="self-start text-sm font-semibold text-bleu underline underline-offset-2">
          Ordinateur, souci d&apos;installation ? Le guide complet
        </Link>
      </div>
    </div>
  );
}
