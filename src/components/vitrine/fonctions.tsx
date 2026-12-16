"use client";

import { useState, type PointerEvent, type ReactNode } from "react";

/*
 * « Ce que tu peux faire avec MyCadet » : six tuiles courtes, chacune avec une petite animation qui montre l'idée.
 * La tuile penche vers le pointeur ; un toucher ouvre une phrase de plus.
 */

const FONCTIONS: { titre: string; texte: string; plus: string; anim: ReactNode }[] = [
  {
    titre: "Importer tes résultats",
    texte: "Ton fichier Pilotest devient un tableau clair.",
    plus: "Tu exportes ton historique depuis Pilotest, tu le déposes dans MyCadet. Ton mot de passe Pilotest ne nous est jamais demandé.",
    anim: <AnimImport />,
  },
  {
    titre: "Voir ta progression",
    texte: "Une courbe par épreuve, mise à jour à chaque import.",
    plus: "Médiane de tes dernières Stanines, tendance, épreuves pas encore travaillées. Tes notes ne sont jamais modifiées.",
    anim: <AnimCourbe />,
  },
  {
    titre: "Savoir quoi travailler",
    texte: "Tes priorités et des séances de 10 à 25 minutes.",
    plus: "Tu choisis tes jours. Pas d'horaire imposé, pas de reproche si tu fais une pause.",
    anim: <AnimListe />,
  },
  {
    titre: "Suivre des cours",
    texte: "PSY0, PSY1, PSY2 : les étapes, les méthodes, l'entretien.",
    plus: "Chaque fiche affiche sa source, sa date et son niveau de fiabilité, de N1 à N4.",
    anim: <AnimFiches />,
  },
  {
    titre: "Progresser en anglais",
    texte: "Test de niveau, vocabulaire, écoute et oral.",
    plus: "Le vocabulaire revient au bon moment grâce aux révisions espacées.",
    anim: <AnimMot />,
  },
  {
    titre: "Apprendre l'aéronautique",
    texte: "Instruments, météo, espaces aériens, en fiches courtes.",
    plus: "Chaque thème se termine par un quiz corrigé.",
    anim: <AnimHorizon />,
  },
];

export function Fonctions() {
  const [ouverte, setOuverte] = useState<number | null>(null);
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {FONCTIONS.map((f, i) => (
        <Tuile key={f.titre} {...f} ouverte={ouverte === i} basculer={() => setOuverte((o) => (o === i ? null : i))} />
      ))}
    </div>
  );
}

function Tuile({ titre, texte, plus, anim, ouverte, basculer }: (typeof FONCTIONS)[number] & { ouverte: boolean; basculer: () => void }) {
  const incliner = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--rx", `${((e.clientY - r.top) / r.height - 0.5) * -7}deg`);
    e.currentTarget.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 9}deg`);
  };
  const redresser = (e: PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
  };
  return (
    <button type="button" aria-expanded={ouverte} onClick={basculer} onPointerMove={incliner} onPointerLeave={redresser} className={`tuile group flex flex-col gap-3 rounded-[1.4rem] border bg-carte p-5 text-left ${ouverte ? "border-encre" : "border-filet"}`}>
      <span aria-hidden className="tuile__scene flex h-28 items-center justify-center overflow-hidden rounded-[1rem] bg-papier">
        {anim}
      </span>
      <span className="flex items-start justify-between gap-3">
        <span className="flex flex-col gap-1">
          <span className="text-lg leading-snug font-semibold">{titre}</span>
          <span className="text-sm leading-6 text-doux">{texte}</span>
        </span>
        <span aria-hidden className={`mt-1 flex size-7 shrink-0 items-center justify-center rounded-full border border-filet text-base transition-transform duration-300 ${ouverte ? "rotate-45 bg-encre text-sur-encre" : ""}`}>
          +
        </span>
      </span>
      <span className={`grid transition-[grid-template-rows] duration-300 ${ouverte ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <span className="overflow-hidden text-sm leading-6">{plus}</span>
      </span>
    </button>
  );
}

/* ---------- Petites animations (purement illustratives) ---------- */

function AnimImport() {
  return (
    <span className="relative flex items-center gap-5">
      <span className="anim-fichier flex h-12 w-10 flex-col items-center justify-end rounded-md border border-filet bg-carte pb-1.5 font-mono text-[8px] font-semibold text-doux shadow-sm">
        CSV
      </span>
      <span className="text-doux">→</span>
      <span className="grid grid-cols-3 gap-1 rounded-md border border-filet bg-carte p-1.5">
        {Array.from({ length: 9 }, (_, i) => (
          <span key={i} className="anim-cellule h-2 w-4 rounded-sm bg-bleu/70" style={{ animationDelay: `${1.1 + i * 0.08}s` }} />
        ))}
      </span>
    </span>
  );
}

function AnimCourbe() {
  return (
    <svg viewBox="0 0 160 70" className="h-20 w-40">
      {[12, 35, 58].map((y) => (
        <line key={y} x1="4" x2="156" y1={y} y2={y} stroke="var(--filet)" strokeDasharray="3 4" />
      ))}
      <polyline className="anim-trace" pathLength={1} points="6,58 30,50 52,52 76,40 98,36 120,24 150,14" fill="none" stroke="var(--bleu)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle className="anim-point" cx="150" cy="14" r="5" fill="var(--jaune)" stroke="var(--bleu)" strokeWidth="2" />
    </svg>
  );
}

function AnimListe() {
  return (
    <span className="flex w-40 flex-col gap-1.5">
      {["Calcul mental", "Mémoire", "Anglais"].map((x, i) => (
        <span key={x} className="flex items-center gap-2 rounded-md border border-filet bg-carte px-2 py-1 text-[10px] font-semibold">
          <span className="anim-coche flex size-3.5 items-center justify-center rounded-full border border-doux text-[8px] text-white" style={{ animationDelay: `${0.5 + i * 0.7}s` }}>
            ✓
          </span>
          {x}
          <span className="ml-auto font-mono text-[8px] text-doux">{[15, 10, 10][i]} min</span>
        </span>
      ))}
    </span>
  );
}

function AnimFiches() {
  return (
    <span className="relative h-20 w-36">
      {["N1", "N2", "N4"].map((n, i) => (
        <span
          key={n}
          className="anim-fiche absolute inset-x-0 flex h-14 flex-col justify-between rounded-lg border border-filet bg-carte p-2 shadow-sm"
          style={{ top: i * 9, left: i * 8, right: -i * 8, animationDelay: `${i * 0.25}s`, zIndex: 3 - i }}
        >
          <span className="h-1.5 w-3/4 rounded-full bg-filet" />
          <span className="flex items-center gap-1">
            <span className={`rounded-full border px-1 text-[7px] ${n === "N1" ? "border-vert" : n === "N2" ? "border-ocre" : "border-filet"}`}>{n}</span>
            <span className="h-1 w-1/3 rounded-full bg-filet" />
          </span>
        </span>
      ))}
    </span>
  );
}

function AnimMot() {
  return (
    <span className="anim-mot relative h-16 w-36 [perspective:500px]">
      <span className="anim-mot__interieur absolute inset-0 [transform-style:preserve-3d]">
        <span className="absolute inset-0 flex items-center justify-center rounded-lg border border-filet bg-carte text-sm font-extrabold [backface-visibility:hidden]">runway</span>
        <span className="absolute inset-0 flex items-center justify-center rounded-lg border border-encre bg-surligneur text-sm font-semibold [backface-visibility:hidden] [transform:rotateY(180deg)]">piste</span>
      </span>
    </span>
  );
}

function AnimHorizon() {
  return (
    <span className="relative size-20 overflow-hidden rounded-full border-4 border-encre">
      <span className="anim-horizon absolute -inset-6">
        <span className="absolute inset-x-0 top-0 h-1/2 bg-[#3a7be8]" />
        <span className="absolute inset-x-0 bottom-0 h-1/2 bg-[#9a6a3b]" />
        <span className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-white" />
      </span>
      <span className="absolute top-1/2 left-1/2 h-[3px] w-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-jaune" />
    </span>
  );
}
