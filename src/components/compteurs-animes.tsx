"use client";

import { useEffect, useState } from "react";

const DUREE_ANIMATION = 1250;

function formaterNombre(valeur: number, mode: "nombre" | "temps") {
  if (mode === "nombre") return String(Math.round(valeur));
  const minutes = Math.round(valeur);
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, "0")} min`;
}

export function NombreAnime({
  valeur,
  mode = "nombre",
  delai = 0,
}: {
  valeur: number;
  mode?: "nombre" | "temps";
  delai?: number;
}) {
  const [valeurAnimee, setValeurAnimee] = useState(0);

  useEffect(() => {
    let animation = 0;
    let temporisation = 0;
    let annule = false;
    const reduire = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduire || valeur <= 0) {
      setValeurAnimee(valeur);
      return;
    }

    temporisation = window.setTimeout(() => {
      const depart = performance.now();
      const avancer = (maintenant: number) => {
        if (annule) return;
        const progression = Math.min(1, (maintenant - depart) / DUREE_ANIMATION);
        const ralentissement = 1 - (1 - progression) ** 4;
        setValeurAnimee(valeur * ralentissement);
        if (progression < 1) animation = requestAnimationFrame(avancer);
      };
      animation = requestAnimationFrame(avancer);
    }, delai);

    return () => {
      annule = true;
      window.clearTimeout(temporisation);
      cancelAnimationFrame(animation);
    };
  }, [delai, valeur]);

  return <span aria-hidden="true">{formaterNombre(valeurAnimee, mode)}</span>;
}

function useLancement(delai: number) {
  const [lance, setLance] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setLance(true);
      return;
    }
    const temporisation = window.setTimeout(() => setLance(true), delai);
    return () => window.clearTimeout(temporisation);
  }, [delai]);
  return lance;
}

export function AnneauAnime({
  valeur,
  couleur,
  nom,
  delai = 0,
}: {
  valeur: number | null;
  couleur: string | null;
  nom: string;
  delai?: number;
}) {
  const rayon = 44;
  const perimetre = 2 * Math.PI * rayon;
  const lance = useLancement(delai);
  const limitee = valeur === null ? 0 : Math.max(0, Math.min(100, valeur));
  const rempli = (perimetre * limitee) / 100;

  return (
    <div className="relative size-28 shrink-0" role="img" aria-label={`${nom} : ${valeur === null ? "non mesuré" : `${valeur} sur 100`}`}>
      <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden>
        <circle cx="50" cy="50" r={rayon} fill="none" stroke="currentColor" strokeWidth="7" className="text-filet" />
        {valeur === null ? null : (
          <circle
            cx="50"
            cy="50"
            r={rayon}
            fill="none"
            stroke={couleur ?? undefined}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={perimetre}
            strokeDashoffset={lance ? perimetre - rempli : perimetre}
            className="transition-[stroke-dashoffset] duration-[1250ms] ease-out motion-reduce:transition-none"
            style={{ transitionDelay: `${delai}ms` }}
          />
        )}
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-3xl font-semibold leading-none" style={couleur ? { color: couleur } : undefined}>
          {valeur === null ? "—" : <NombreAnime valeur={valeur} delai={delai} />}
        </span>
        <span className="mt-1 font-mono text-xs text-doux">/ 100</span>
      </span>
    </div>
  );
}

export function BarreAnimee({ valeur, couleur, delai = 0 }: { valeur: number; couleur: string; delai?: number }) {
  const lance = useLancement(delai);
  return (
    <span className="relative block h-1.5 w-full overflow-hidden rounded-full bg-filet" aria-hidden="true">
      <span
        className="absolute inset-y-0 left-0 origin-left rounded-full transition-transform duration-[850ms] ease-out motion-reduce:transition-none"
        style={{ transform: `scaleX(${lance ? Math.max(0, Math.min(100, valeur)) / 100 : 0})`, backgroundColor: couleur }}
      />
    </span>
  );
}
