"use client";

import { useEffect, useRef, useState } from "react";

// Simulation d'import, entièrement locale : aucun fichier n'est lu ni envoyé, les chiffres sont des exemples.
const ETAPES = [
  { libelle: "Fichier d'exemple lu", detail: "124 lignes, 0 rejetée" },
  { libelle: "Tentatives classées", detail: "12 nouvelles · 112 déjà importées" },
  { libelle: "Lignes identiques signalées", detail: "2 gardées, jamais effacées" },
  { libelle: "Priorités de la semaine calculées", detail: "par aptitude" },
] as const;

const PRIORITES: { aptitude: string; stanine: number; note: string; ton: "bas" | "moyen" | "haut" }[] = [
  { aptitude: "Mémoire de travail", stanine: 3, note: "La plus basse : à travailler en premier", ton: "bas" },
  { aptitude: "Raisonnement numérique", stanine: 5, note: "En hausse : garde le rythme", ton: "moyen" },
  { aptitude: "Vision spatiale", stanine: 7, note: "Stable : une séance pour l'entretenir", ton: "haut" },
];

const PAS = 650;

type Etat = "attente" | "en-cours" | "fini";

export function EssaiImport() {
  const [etat, setEtat] = useState<Etat>("attente");
  const [faites, setFaites] = useState(0);
  const minuteurs = useRef<number[]>([]);

  useEffect(() => () => minuteurs.current.forEach((m) => window.clearTimeout(m)), []);

  const lancer = () => {
    minuteurs.current.forEach((m) => window.clearTimeout(m));
    minuteurs.current = [];
    const rapide = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setFaites(0);
    setEtat("en-cours");
    ETAPES.forEach((_, i) => {
      minuteurs.current.push(window.setTimeout(() => setFaites(i + 1), rapide ? 0 : PAS * (i + 1)));
    });
    minuteurs.current.push(window.setTimeout(() => setEtat("fini"), rapide ? 0 : PAS * (ETAPES.length + 1)));
  };

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-filet bg-carte p-5 shadow-[0_18px_50px_-30px_rgba(29,29,50,0.45)] sm:p-7">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold tracking-wider text-ocre uppercase">Essai sans compte</span>
        <span className="rounded-full bg-surligneur px-3 py-1 text-[11px] font-semibold text-bleu">Données d&apos;exemple</span>
      </div>

      {etat === "attente" ? (
        <div className="flex flex-col items-center gap-4 rounded-[1.4rem] border-2 border-dashed border-filet px-4 py-8 text-center">
          <span aria-hidden className="flex size-12 items-center justify-center rounded-2xl bg-jaune text-encre">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 15V3M7 8l5-5 5 5" />
              <path d="M4 15v5h16v-5" />
            </svg>
          </span>
          <p className="max-w-xs text-sm leading-6 text-doux">
            Dans l&apos;appli, tu déposes ici l&apos;export de ton historique Pilotest. Essaie avec un fichier fictif :
          </p>
          <button type="button" onClick={lancer} className="rounded-full bg-bleu px-6 py-3 text-sm text-white hover:brightness-95">
            Lancer l&apos;import d&apos;exemple
          </button>
        </div>
      ) : (
        <ol className="flex flex-col gap-2.5" aria-live="polite">
          {ETAPES.map((e, i) => {
            const fait = i < faites;
            const courant = i === faites && etat === "en-cours";
            return (
              <li key={e.libelle} className={`flex items-center gap-3 transition-opacity duration-300 ${fait || courant ? "opacity-100" : "opacity-35"}`}>
                <span
                  aria-hidden
                  className={`flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold transition-colors ${
                    fait ? "bg-bleu text-white" : "border-2 border-filet"
                  } ${courant ? "essai-import__attente border-bleu" : ""}`}
                >
                  {fait ? "✓" : ""}
                </span>
                <span className="flex flex-1 flex-wrap items-baseline justify-between gap-x-3">
                  <span className="text-sm font-semibold">{e.libelle}</span>
                  {fait ? <span className="text-xs text-doux">{e.detail}</span> : null}
                </span>
              </li>
            );
          })}
        </ol>
      )}

      {etat === "fini" ? (
        <div className="essai-import__resultat flex flex-col gap-3 border-t border-filet pt-4">
          <p className="text-base font-bold">Tes priorités de la semaine</p>
          <ul className="flex flex-col gap-2">
            {PRIORITES.map((p, i) => (
              <li key={p.aptitude} className="flex items-center gap-3 rounded-[1.1rem] border border-filet bg-papier/60 px-3.5 py-3" style={{ animationDelay: `${i * 120}ms` }}>
                <span className="font-mono text-xs text-doux">{i + 1}</span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-semibold">{p.aptitude}</span>
                  <span className="text-xs text-doux">{p.note}</span>
                </span>
                <span className="flex items-center gap-1.5" role="img" aria-label={`Stanine médiane ${p.stanine} sur 9`}>
                  <span aria-hidden className="flex gap-[2px]">
                    {Array.from({ length: 9 }, (_, k) => (
                      <span
                        key={k}
                        className={`h-3 w-1 rounded-[1px] ${k < p.stanine ? (k < 3 ? "bg-stanine-bas" : k < 6 ? "bg-stanine-moyen" : "bg-stanine-haut") : "bg-filet"}`}
                      />
                    ))}
                  </span>
                  <span className="w-3 font-mono text-xs font-semibold">{p.stanine}</span>
                </span>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-xs leading-5 text-doux">Rien n&apos;a été envoyé : tout s&apos;est passé dans ton navigateur.</p>
            <button type="button" onClick={lancer} className="text-sm text-bleu underline underline-offset-2">
              Rejouer
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
