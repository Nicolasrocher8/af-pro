"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { etapesAndroid, etapesIphone } from "@/app/(public)/installer/tutoriel";
import { EcranAndroid, EcranIphone } from "@/components/vitrine/ecrans";
import { Telephone } from "@/components/vitrine/telephone";

/*
 * Tutoriel d'installation joué comme une vidéo dans le téléphone : l'instruction s'affiche en sous-titre dans l'écran,
 * des barres montrent la progression, et toucher le téléphone met en pause. Les textes sont ceux de la page /installer.
 */
type Appareil = "iphone" | "android";
const DUREE_ETAPE = 3400;
const ADRESSE_PAR_DEFAUT = "af-pro-three.vercel.app";

const rien = () => () => {};
const lireAdresse = () => window.location.host;
const lireAppareil = (): Appareil => (/Android/.test(navigator.userAgent) ? "android" : "iphone");
const requeteReduit = "(prefers-reduced-motion: reduce)";
const abonnerReduit = (rappel: () => void) => {
  const m = window.matchMedia(requeteReduit);
  m.addEventListener("change", rappel);
  return () => m.removeEventListener("change", rappel);
};

export function TutoInstallation() {
  const adresse = useSyncExternalStore(rien, lireAdresse, () => ADRESSE_PAR_DEFAUT);
  const detecte = useSyncExternalStore(rien, lireAppareil, () => "iphone" as Appareil);
  const reduit = useSyncExternalStore(abonnerReduit, () => window.matchMedia(requeteReduit).matches, () => false);
  const [choix, setChoix] = useState<Appareil | null>(null);
  const appareil = choix ?? detecte;
  const [horloge, setHorloge] = useState(0);
  const [lecture, setLecture] = useState(true);
  const [aLEcran, setALEcran] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const etapes = appareil === "iphone" ? etapesIphone(adresse) : etapesAndroid(adresse);
  const total = etapes.length * DUREE_ETAPE;
  const etape = Math.floor(horloge / DUREE_ETAPE) % etapes.length;
  const t = horloge % DUREE_ETAPE;
  const enCours = lecture && aLEcran && !reduit;

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observateur = new IntersectionObserver(([e]) => setALEcran(e.isIntersecting), { threshold: 0.3 });
    observateur.observe(element);
    return () => observateur.disconnect();
  }, []);

  useEffect(() => {
    if (!enCours) return;
    let precedent = performance.now();
    const minuteur = window.setInterval(() => {
      const maintenant = performance.now();
      const dt = Math.min(250, maintenant - precedent);
      precedent = maintenant;
      setHorloge((h) => (h + dt) % total);
    }, 60);
    return () => window.clearInterval(minuteur);
  }, [enCours, total]);

  const choisirAppareil = (a: Appareil) => {
    setChoix(a);
    setHorloge(0);
  };
  const aller = (i: number) => setHorloge(((i + etapes.length) % etapes.length) * DUREE_ETAPE);
  const e = etapes[etape];

  return (
    <div ref={ref} className="flex flex-col items-center gap-5">
      <div role="tablist" aria-label="Ton téléphone" className="flex gap-1 rounded-full border border-filet bg-carte p-1">
        {(["iphone", "android"] as const).map((a) => (
          <button
            key={a}
            type="button"
            role="tab"
            aria-selected={appareil === a}
            onClick={() => choisirAppareil(a)}
            className="rounded-full px-5 py-2 text-sm text-doux aria-selected:bg-encre aria-selected:text-sur-encre"
          >
            {a === "iphone" ? "iPhone" : "Android"}
          </button>
        ))}
      </div>

      <div className="relative">
        <span aria-hidden className="absolute inset-x-6 top-10 bottom-16 -z-10 rounded-full bg-cyan/50 blur-3xl" />
        {/* Toucher le téléphone met en pause ou relance (les boutons dessous font de même au clavier). */}
        <div onClick={() => setLecture((l) => !l)} className="cursor-pointer">
          <Telephone largeur={260} ratio="9 / 17">
            <div className="relative flex h-full flex-col overflow-hidden">
              <div key={`${appareil}-${etape}`} className="visite-ecran flex h-full flex-col">
                {appareil === "iphone" ? <EcranIphone etape={etape + 1} adresse={adresse} /> : <EcranAndroid etape={etape + 1} adresse={adresse} />}
              </div>
              {/* Progression façon story et sous-titre dans l'écran. */}
              <div aria-hidden className="absolute top-[30px] right-3 left-3 z-20 flex gap-1">
                {etapes.map((x, i) => (
                  <span key={i} className="h-[3px] flex-1 overflow-hidden rounded-full bg-encre/15">
                    <span className="block h-full rounded-full bg-encre/75" style={{ width: `${(i < etape ? 1 : i === etape ? (reduit ? 1 : t / DUREE_ETAPE) : 0) * 100}%` }} />
                  </span>
                ))}
              </div>
              <div key={`st-${appareil}-${etape}`} className="tuto-sous-titre absolute top-11 right-2.5 left-2.5 z-20 rounded-2xl bg-encre/85 px-3 py-2.5 text-sur-encre shadow-lg backdrop-blur-md" aria-live="polite">
                <span className="block text-[9px] font-semibold tracking-wider text-jaune uppercase">
                  Étape {etape + 1} sur {etapes.length}
                </span>
                <span className="mt-0.5 block text-[13px] leading-snug font-semibold">{e.titre}</span>
              </div>
              {!lecture && !reduit ? (
                <span aria-hidden className="absolute inset-0 z-30 flex items-center justify-center bg-encre/25 backdrop-blur-[2px]">
                  <span className="flex size-14 items-center justify-center rounded-full bg-white/90 text-2xl text-encre shadow-lg">▶</span>
                </span>
              ) : null}
            </div>
          </Telephone>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button type="button" onClick={() => aller(etape - 1)} aria-label="Étape précédente" className="flex size-10 items-center justify-center rounded-full border border-filet bg-carte hover:border-encre">
          ⏮
        </button>
        <button
          type="button"
          onClick={() => setLecture((l) => !l)}
          disabled={reduit}
          className="flex h-10 min-w-28 items-center justify-center gap-2 rounded-full bg-encre px-4 text-sm font-semibold text-sur-encre disabled:opacity-50"
        >
          <span aria-hidden>{lecture && !reduit ? "❚❚" : "▶"}</span>
          {lecture && !reduit ? "Pause" : "Lecture"}
        </button>
        <button type="button" onClick={() => aller(etape + 1)} aria-label="Étape suivante" className="flex size-10 items-center justify-center rounded-full border border-filet bg-carte hover:border-encre">
          ⏭
        </button>
      </div>
      <Link href="/installer" className="text-sm font-semibold text-bleu underline underline-offset-2">
        Sur ordinateur ou un souci ? Le guide complet
      </Link>
    </div>
  );
}
