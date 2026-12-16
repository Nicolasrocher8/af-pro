"use client";

import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/ui";

// « Comment ça marche » piloté par le défilement : la section reste en place et la carte passe d'une étape à l'autre.
// Les données affichées sont des exemples ; l'export Pilotest se fait sur Pilotest, AF Pro n'y accède jamais.
const ETAPES = [
  { titre: "Exporte ton historique", texte: "Depuis ton compte Pilotest, télécharge le fichier de tes résultats. AF Pro ne te demande jamais ton mot de passe." },
  { titre: "Dépose-le dans AF Pro", texte: "AF Pro lit chaque tentative, repère les nouvelles et signale les doublons, sans jamais rien effacer." },
  { titre: "Suis tes priorités", texte: "Ton carnet classe tes aptitudes et te propose la séance du jour. Des repères d'entraînement, pas des pronostics." },
] as const;

export function RecitDefilement() {
  const ref = useRef<HTMLElement>(null);
  const [etape, setEtape] = useState(0);
  const [progression, setProgression] = useState(0);

  useEffect(() => {
    let image = 0;
    const calculer = () => {
      image = 0;
      const section = ref.current;
      if (!section) return;
      const r = section.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
      setProgression(p);
      setEtape(Math.min(ETAPES.length - 1, Math.floor(p * ETAPES.length)));
    };
    const demander = () => {
      if (!image) image = requestAnimationFrame(calculer);
    };
    demander();
    window.addEventListener("scroll", demander, { passive: true });
    window.addEventListener("resize", demander);
    return () => {
      window.removeEventListener("scroll", demander);
      window.removeEventListener("resize", demander);
      cancelAnimationFrame(image);
    };
  }, []);

  return (
    <section ref={ref} aria-labelledby="recit-titre" className="relative border-t border-filet" style={{ height: `${ETAPES.length * 90 + 30}svh` }}>
      <div className="sticky top-0 flex h-[100svh] flex-col justify-start gap-3 pt-20 pb-3 md:justify-center md:gap-10 md:py-20">
        <div className="flex max-w-2xl flex-col gap-3">
          <p className="hidden text-xs font-semibold tracking-wider text-ocre uppercase md:block">Comment ça marche</p>
          <h2 id="recit-titre" className="font-serif text-xl font-medium leading-tight sm:text-[2.6rem]">
            De ton export Pilotest <span className="text-bleu">à tes priorités.</span>
          </h2>
        </div>

        <div className="grid items-center gap-4 md:grid-cols-[1fr_1.15fr] md:gap-12">
          {/* Étapes : barre de progression verticale et grands numéros. */}
          <ol className="relative order-2 flex flex-col gap-1 pl-6 md:order-1">
            <span aria-hidden className="absolute top-2 bottom-2 left-0 w-[3px] rounded-full bg-filet" />
            <span aria-hidden className="absolute top-2 left-0 w-[3px] rounded-full bg-bleu transition-[height] duration-150" style={{ height: `calc(${progression * 100}% - ${progression}rem)` }} />
            {ETAPES.map((e, i) => {
              const actif = i === etape;
              return (
                <li key={e.titre} className={`flex flex-col gap-1 transition-all duration-500 ${actif ? "opacity-100" : "hidden opacity-30 md:flex"}`}>
                  <span className={`font-mono text-3xl font-extrabold tracking-tight transition-colors duration-500 md:text-5xl ${actif ? "text-bleu" : "text-doux"}`}>0{i + 1}</span>
                  <span className="text-lg font-bold">{e.titre}</span>
                  <span className={`text-sm leading-6 text-doux transition-all duration-500 ${actif ? "max-h-24 opacity-100" : "max-h-0 overflow-hidden opacity-0"}`}>{e.texte}</span>
                </li>
              );
            })}
          </ol>

          {/* Carte animée, façon fenêtre de l'appli. */}
          <div className="order-1 md:order-2">
            <div className="relative overflow-hidden rounded-[2rem] border border-filet bg-carte shadow-[0_30px_70px_-35px_rgba(29,29,50,0.55)]">
              <div className="flex items-center justify-between border-b border-filet px-5 py-3">
                <span className="flex items-center gap-2 text-sm font-semibold">
                  <Logo taille={20} /> AF Pro
                </span>
                <span className="flex gap-1.5">
                  {ETAPES.map((_, i) => (
                    <span key={i} className={`h-1.5 rounded-full transition-all duration-500 ${i === etape ? "w-6 bg-bleu" : "w-1.5 bg-filet"}`} />
                  ))}
                </span>
              </div>
              <div key={etape} className="recit-carte relative h-[16.5rem] p-4 sm:h-[20rem] sm:p-6">
                {etape === 0 ? <CarteExport /> : etape === 1 ? <CarteImport /> : <CartePriorites />}
              </div>
              <span className="block px-5 pb-3 text-right text-[11px] text-doux">Données d&apos;exemple</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Curseur({ classe }: { classe: string }) {
  return (
    <svg aria-hidden className={`recit-curseur ${classe}`} width="26" height="26" viewBox="0 0 24 24">
      <path d="M4 2l15 9-6.5 1.6L9.5 19z" fill="#1d1d32" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

function CarteExport() {
  return (
    <div className="flex h-full flex-col gap-3">
      <span className="text-xs font-semibold tracking-wider text-ocre uppercase">Sur ton compte Pilotest</span>
      <div className="flex flex-1 flex-col gap-2 rounded-[1.2rem] border border-filet bg-papier/70 p-4">
        <span className="text-sm font-semibold">Historique de tes tentatives</span>
        {[78, 62, 70, 54].map((l, i) => (
          <span key={i} className="recit-ligne flex items-center gap-2" style={{ animationDelay: `${150 + i * 90}ms` }}>
            <span className="size-2 rounded-full bg-filet" />
            <span className="h-2 rounded-full bg-filet" style={{ width: `${l}%` }} />
          </span>
        ))}
        <span className="recit-bouton mt-auto self-start rounded-full bg-encre px-4 py-2 text-xs font-semibold text-sur-encre">Exporter l&apos;historique (CSV)</span>
      </div>
      <span className="recit-fichier flex items-center gap-2 self-end rounded-full border border-filet bg-carte px-3 py-1.5 text-xs font-semibold shadow-md">
        <span className="rounded bg-jaune px-1.5 py-0.5 text-[10px]">CSV</span> historique.csv
      </span>
      <Curseur classe="recit-curseur--export" />
    </div>
  );
}

function CarteImport() {
  const lignes = ["124 lignes lues, 0 rejetée", "12 nouvelles · 112 déjà importées", "2 lignes identiques signalées et gardées"];
  return (
    <div className="flex h-full flex-col gap-4">
      <div className="relative flex h-24 items-center justify-center rounded-[1.2rem] border-2 border-dashed border-bleu/40 bg-surligneur/50">
        <span className="recit-depot flex items-center gap-2 rounded-full border border-filet bg-carte px-3 py-1.5 text-xs font-semibold shadow-md">
          <span className="rounded bg-jaune px-1.5 py-0.5 text-[10px]">CSV</span> historique.csv
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-filet">
        <span className="recit-barre block h-full rounded-full bg-gradient-to-r from-cyan to-bleu" />
      </div>
      <ul className="flex flex-col gap-2.5">
        {lignes.map((l, i) => (
          <li key={l} className="recit-ligne flex items-center gap-2.5 text-sm" style={{ animationDelay: `${1100 + i * 260}ms` }}>
            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-bleu text-[10px] font-bold text-white">✓</span>
            {l}
          </li>
        ))}
      </ul>
    </div>
  );
}

function CartePriorites() {
  const priorites: [string, number, string][] = [
    ["Mémoire de travail", 3, "À travailler en premier"],
    ["Raisonnement numérique", 5, "En hausse"],
    ["Vision spatiale", 7, "Stable"],
  ];
  return (
    <div className="flex h-full flex-col gap-2 sm:gap-3">
      <span className="text-base font-bold">Tes priorités de la semaine</span>
      {priorites.map(([nom, v, note], i) => (
        <div key={nom} className="recit-ligne flex items-center gap-3 rounded-[1.1rem] border border-filet bg-papier/60 px-3.5 py-2 sm:py-2.5" style={{ animationDelay: `${120 + i * 160}ms` }}>
          <span className="font-mono text-xs text-doux">{i + 1}</span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-sm font-semibold">{nom}</span>
            <span className="text-xs text-doux">{note}</span>
          </span>
          <span className="flex gap-[2px]" role="img" aria-label={`Stanine ${v} sur 9`}>
            {Array.from({ length: 9 }, (_, k) => (
              <span
                key={k}
                className={`recit-stanine h-3 w-1 rounded-[1px] ${k < v ? (k < 3 ? "bg-stanine-bas" : k < 6 ? "bg-stanine-moyen" : "bg-stanine-haut") : "bg-filet"}`}
                style={{ animationDelay: `${300 + i * 160 + k * 45}ms` }}
              />
            ))}
          </span>
        </div>
      ))}
      <span className="recit-ligne mt-auto flex items-center gap-2 self-start rounded-full bg-encre px-3.5 py-2 text-xs font-semibold text-sur-encre" style={{ animationDelay: "900ms" }}>
        <span className="flex size-4 items-center justify-center rounded-full bg-jaune text-[9px] text-encre">✓</span> Séance du jour : 15 min
      </span>
    </div>
  );
}
