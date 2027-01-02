"use client";

import { useEffect, useRef, useState } from "react";

const ETAPES = [
  {
    titre: "Ouvre tes résultats Pilotest",
    texte: "Le bouton t’emmène directement sur la page de tes résultats.",
    debut: 0,
    fin: 3.5,
  },
  {
    titre: "Repère l’export CSV",
    texte: "Descends sur la page jusqu’à la zone qui permet d’exporter tes résultats.",
    debut: 3.5,
    fin: 7.5,
  },
  {
    titre: "Télécharge le fichier",
    texte: "Lance le téléchargement et garde le fichier CSV tel quel.",
    debut: 7.5,
    fin: 11.5,
  },
  {
    titre: "Importe-le dans MyCadet",
    texte: "Reviens ici, choisis le CSV téléchargé, puis vérifie les résultats avant de les enregistrer.",
    debut: 11.5,
    fin: 15,
  },
] as const;

export function TutorielImport({ onChoisirFichier }: { onChoisirFichier: () => void }) {
  const [ouvert, setOuvert] = useState(false);
  const [etape, setEtape] = useState(0);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!ouvert) return;
    const fermerEchap = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOuvert(false);
    };
    window.addEventListener("keydown", fermerEchap);
    return () => window.removeEventListener("keydown", fermerEchap);
  }, [ouvert]);

  const jouerEtape = (index: number) => {
    setEtape(index);
    const lecteur = video.current;
    if (!lecteur) return;
    lecteur.currentTime = ETAPES[index].debut;
    void lecteur.play().catch(() => undefined);
  };

  const choisirFichier = () => {
    setOuvert(false);
    window.setTimeout(onChoisirFichier, 100);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOuvert(true)}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-bleu/25 bg-carte px-5 py-2.5 text-sm font-semibold text-bleu transition hover:-translate-y-0.5 hover:border-bleu hover:shadow-md"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/></svg>
        Voir le guide vidéo
      </button>

      {ouvert ? (
        <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-encre/75 p-3 backdrop-blur-md sm:p-6" onMouseDown={(event) => { if (event.target === event.currentTarget) setOuvert(false); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="titre-guide-csv" className="relative my-auto max-h-[94dvh] w-full max-w-6xl overflow-y-auto rounded-[1.75rem] border border-white/10 bg-carte p-5 text-encre shadow-2xl sm:rounded-[2rem] sm:p-8 lg:p-10">
            <button type="button" onClick={() => setOuvert(false)} aria-label="Fermer le guide" className="absolute top-4 right-4 grid size-10 place-items-center rounded-full border border-filet text-xl text-doux transition hover:bg-surligneur hover:text-encre">×</button>
            <header className="max-w-4xl pr-10">
              <p className="text-xs font-bold tracking-[.18em] text-ocre uppercase">Guide · 1 minute</p>
              <h2 id="titre-guide-csv" className="mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-5xl">Importer tes résultats Pilotest</h2>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-doux sm:text-base sm:leading-7">Suis les étapes sur l’extrait vidéo : ouvre l’export, récupère ton CSV, puis charge-le dans MyCadet pour retrouver ta progression.</p>
            </header>

            <div className="mt-7 grid gap-5 lg:grid-cols-[.9fr_1.1fr] lg:items-start">
              <ol className="grid gap-2.5">
                {ETAPES.map((item, index) => (
                  <li key={item.titre}>
                    <button
                      type="button"
                      aria-current={etape === index ? "step" : undefined}
                      onClick={() => jouerEtape(index)}
                      className={`flex min-h-20 w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition sm:p-4 ${etape === index ? "border-bleu/40 bg-bleu/8 shadow-sm" : "border-filet bg-carte hover:bg-surligneur"}`}
                    >
                      <span className={`grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold ${etape === index ? "bg-bleu text-white" : "bg-surligneur text-encre"}`}>{index + 1}</span>
                      <span className="min-w-0">
                        <span className="block font-semibold leading-5">{item.titre}</span>
                        <span className="mt-1 block text-sm leading-5 text-doux">{item.texte}</span>
                      </span>
                      <span aria-hidden="true" className={`ml-auto shrink-0 pt-1 ${etape === index ? "text-bleu" : "text-doux"}`}>▶</span>
                    </button>
                  </li>
                ))}
              </ol>

              <div className="overflow-hidden rounded-2xl border border-filet bg-encre shadow-lg">
                <div className="flex h-11 items-center gap-1.5 border-b border-white/10 bg-encre/90 px-4" aria-hidden="true">
                  <span className="size-2.5 rounded-full bg-corail"/><span className="size-2.5 rounded-full bg-jaune"/><span className="size-2.5 rounded-full bg-vert"/>
                  <span className="ml-2 truncate rounded-md bg-white/10 px-3 py-1 text-xs text-white/65">Pilotest · export des résultats</span>
                </div>
                <video
                  ref={video}
                  controls
                  playsInline
                  preload="metadata"
                  muted
                  poster="/images/tutoriel-import-pilotest.jpg"
                  onTimeUpdate={(event) => {
                    const lecteur = event.currentTarget;
                    if (lecteur.currentTime >= ETAPES[etape].fin) lecteur.pause();
                  }}
                  className="aspect-[16/10] w-full bg-black object-contain"
                  aria-label={`Extrait ${etape + 1} sur 4 : ${ETAPES[etape].titre}`}
                >
                  <source src="/videos/tutoriel-import-pilotest.mp4" type="video/mp4" />
                  Ton navigateur ne peut pas lire cette vidéo.
                </video>
                <div className="flex items-center justify-between gap-3 px-4 py-3 text-xs text-white/70">
                  <span>Extrait {etape + 1} sur {ETAPES.length} · {ETAPES[etape].titre}</span>
                  <span className="flex gap-1.5" aria-hidden="true">{ETAPES.map((item, index) => <span key={item.titre} className={`h-1.5 w-7 rounded-full ${index === etape ? "bg-jaune" : "bg-white/20"}`} />)}</span>
                </div>
              </div>
            </div>

            <footer className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-filet pt-5">
              <a href="https://www.pilotest.com/fr/results" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 px-1 text-sm font-semibold text-bleu underline underline-offset-4">Ouvrir la page d’export Pilotest <span aria-hidden="true">↗</span></a>
              <button type="button" onClick={choisirFichier} className="inline-flex min-h-11 items-center justify-center rounded-full bg-bleu px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-95">J’ai compris · choisir mon CSV</button>
            </footer>
          </section>
        </div>
      ) : null}
    </>
  );
}
