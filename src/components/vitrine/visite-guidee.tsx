"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Logo } from "@/components/ui";
import { CarnetExemple, Telephone } from "@/components/vitrine/telephone";

// Visite guidée de la vitrine : chaque étape montre un écran de l'appli, avec des données d'exemple.
const ETAPES: { nom: string; titre: string; texte: string; points: string[]; ecran: () => ReactNode }[] = [
  {
    nom: "Carnet",
    titre: "Ton carnet, chaque matin",
    texte: "En ouvrant l'appli, tu vois ta séance du jour, ton indice de préparation par étape et tes aptitudes en un coup d'œil.",
    points: ["Séance du jour proposée selon ton rythme", "Indices PSY0, PSY1, PSY2 : des repères, pas des probabilités"],
    ecran: () => <CarnetExemple />,
  },
  {
    nom: "Résultats",
    titre: "Tes Stanines, enfin lisibles",
    texte: "Importe le fichier que Pilotest te laisse exporter. AF Pro classe chaque tentative par épreuve et par aptitude, et calcule ta tendance.",
    points: ["Médiane de tes 5 dernières tentatives", "Tendance en hausse, stable ou en baisse", "Stanines jamais modifiées"],
    ecran: () => <EcranResultats />,
  },
  {
    nom: "Programme",
    titre: "Une semaine qui tient dans ta vie",
    texte: "Tu choisis tes jours d'entraînement. AF Pro propose des séances de 10 à 25 minutes et garde l'œil sur tes échéances.",
    points: ["Compte à rebours vers les dates que tu saisis", "Pas de reproche si tu sautes une semaine"],
    ecran: () => <EcranProgramme />,
  },
  {
    nom: "Cours",
    titre: "Des cours dont tu connais la source",
    texte: "Déroulé des étapes, méthodes par aptitude, entretien, culture aéronautique. Chaque fiche affiche sa source et son niveau de fiabilité.",
    points: ["Niveaux N1 à N4, avec source et date", "Fiches courtes et quiz corrigés"],
    ecran: () => <EcranCours />,
  },
  {
    nom: "Anglais",
    titre: "L'anglais de l'aviation",
    texte: "Un test pour estimer ton niveau, puis du vocabulaire en révisions espacées, de l'écoute et de l'expression orale.",
    points: ["Niveau estimé de A2 à C1", "Le bon mot revient au bon moment"],
    ecran: () => <EcranAnglais />,
  },
];

const DUREE_ETAPE = 6500;

export function VisiteGuidee() {
  const [actif, setActif] = useState(0);
  const [auto, setAuto] = useState(true);
  const [aLEcran, setALEcran] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const listeRef = useRef<HTMLDivElement>(null);

  // La visite ne défile seule que si elle est à l'écran, que personne n'y a touché et que l'appareil accepte les animations.
  useEffect(() => {
    // Avec « réduire les animations », on n'observe pas : la visite reste immobile.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const element = ref.current;
    if (!element || !("IntersectionObserver" in window)) return;
    const observateur = new IntersectionObserver(([e]) => setALEcran(e.isIntersecting), { threshold: 0.35 });
    observateur.observe(element);
    return () => observateur.disconnect();
  }, []);

  useEffect(() => {
    if (!auto || !aLEcran) return;
    const minuteur = window.setTimeout(() => setActif((i) => (i + 1) % ETAPES.length), DUREE_ETAPE);
    return () => window.clearTimeout(minuteur);
  }, [auto, aLEcran, actif]);

  // Sur iPhone, la rangée d'onglets glisse pour garder l'onglet actif visible (sans faire défiler la page).
  useEffect(() => {
    const liste = listeRef.current;
    const onglet = liste?.children[actif] as HTMLElement | undefined;
    if (!liste || !onglet || liste.scrollWidth <= liste.clientWidth) return;
    liste.scrollTo({ left: onglet.offsetLeft - liste.offsetLeft - 20, behavior: "smooth" });
  }, [actif]);

  const choisir = (i: number) => {
    setAuto(false);
    setActif(i);
  };

  const etape = ETAPES[actif];

  return (
    // Sur iPhone : onglets, téléphone, puis explication. Sur grand écran : téléphone à droite.
    <div ref={ref} className="grid min-w-0 items-start gap-6 md:grid-cols-[1fr_auto] md:grid-rows-[auto_1fr] md:gap-x-12 md:gap-y-5">
        {/* Onglets : une rangée défilante sur iPhone, une liste détaillée sur grand écran. */}
        <div ref={listeRef} role="tablist" aria-label="Écrans de l'appli" className="min-w-0 md:col-start-1 md:row-start-1 -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 md:mx-0 md:flex-col md:overflow-visible md:px-0">
          {ETAPES.map((e, i) => {
            const estActif = i === actif;
            return (
              <button
                key={e.nom}
                type="button"
                role="tab"
                id={`visite-onglet-${i}`}
                aria-selected={estActif}
                aria-controls="visite-panneau"
                onClick={() => choisir(i)}
                className={`visite-onglet relative shrink-0 overflow-hidden rounded-full border px-4 py-2.5 text-left text-sm transition-colors md:rounded-[1.4rem] md:px-5 md:py-4 ${
                  estActif ? "border-encre bg-carte shadow-[0_8px_24px_-14px_rgba(29,29,50,0.45)]" : "border-filet bg-carte/50 hover:border-encre/40"
                }`}
              >
                <span className="flex items-center gap-3">
                  <span className={`hidden font-mono text-xs md:inline ${estActif ? "text-bleu" : "text-doux"}`}>0{i + 1}</span>
                  <span className="font-semibold">{e.nom}</span>
                  <span className={`hidden text-sm font-normal text-doux md:inline ${estActif ? "" : "truncate"}`}>· {e.titre}</span>
                </span>
                {estActif && auto && aLEcran ? (
                  <span aria-hidden key={`barre-${actif}`} className="visite-progression absolute bottom-0 left-0 h-[3px] bg-bleu" style={{ animationDuration: `${DUREE_ETAPE}ms` }} />
                ) : null}
              </button>
            );
          })}
        </div>

        <div id="visite-panneau" role="tabpanel" aria-labelledby={`visite-onglet-${actif}`} aria-live="polite" className="flex flex-col gap-3 md:col-start-1 md:row-start-2">
          <div key={actif} className="visite-texte flex flex-col gap-3">
            <h3 className="text-2xl leading-tight sm:text-3xl">{etape.titre}</h3>
            <p className="max-w-xl text-base leading-7 text-doux">{etape.texte}</p>
            <ul className="flex flex-col gap-2">
              {etape.points.map((p) => (
                <li key={p} className="flex items-start gap-2.5 text-sm leading-6">
                  <span aria-hidden className="mt-[3px] flex size-4 shrink-0 items-center justify-center rounded-full bg-jaune text-[10px] font-bold text-encre">✓</span>
                  {p}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => choisir((actif - 1 + ETAPES.length) % ETAPES.length)}
              aria-label="Écran précédent"
              className="flex size-10 items-center justify-center rounded-full border border-encre text-lg hover:bg-carte"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => choisir((actif + 1) % ETAPES.length)}
              aria-label="Écran suivant"
              className="flex size-10 items-center justify-center rounded-full bg-encre text-lg text-sur-encre"
            >
              →
            </button>
            <span className="font-mono text-xs text-doux">
              {actif + 1} / {ETAPES.length}
            </span>
          </div>
        </div>

      <div className="row-start-2 flex justify-center md:sticky md:top-8 md:col-start-2 md:row-span-2 md:row-start-1">
        <Telephone legende="Données d'exemple · aucun vrai candidat" largeur={270}>
          <div key={actif} className="visite-ecran flex h-full flex-col">
            {etape.ecran()}
          </div>
        </Telephone>
      </div>
    </div>
  );
}

/* ---------- Écrans d'exemple, dessinés à l'échelle du téléphone ---------- */

function EnTeteEcran({ titre }: { titre: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-1.5">
        <Logo taille={16} />
        <span className="text-[13px] font-semibold">AF Pro</span>
      </div>
      <p className="text-[22px] leading-tight font-extrabold tracking-tight">{titre}</p>
    </div>
  );
}

const CARTE = "rounded-[0.9rem] border border-filet bg-carte p-2.5";
const ETIQUETTE = "text-[8px] font-semibold tracking-wider text-ocre uppercase";

function Barres({ valeur }: { valeur: number }) {
  const couleur = (i: number) => (i < 3 ? "bg-stanine-bas" : i < 6 ? "bg-stanine-moyen" : "bg-stanine-haut");
  return (
    <span className="flex gap-[1.5px]">
      {Array.from({ length: 9 }, (_, i) => (
        <span key={i} className={`h-[7px] w-[3px] rounded-[1px] ${i < valeur ? couleur(i) : "bg-filet"}`} />
      ))}
    </span>
  );
}

function EcranResultats() {
  const epreuves: [string, number, string][] = [
    ["Objets 3D", 7, "↗ +1"],
    ["Calcul mental 1", 6, "→ stable"],
    ["Grilles de calculs", 5, "↗ +1"],
    ["Mémoire de travail I", 3, "↘ −1"],
  ];
  const courbe = [3, 4, 4, 5, 5, 6, 6, 7];
  const points = courbe.map((v, i) => `${(i / (courbe.length - 1)) * 200},${60 - (v / 9) * 56}`).join(" ");
  return (
    <div className="flex h-full flex-col gap-2.5 px-3.5 pt-9 pb-3 text-encre">
      <EnTeteEcran titre="Résultats" />
      <div className={`${CARTE} flex items-center justify-between`}>
        <span className="flex flex-col">
          <span className={ETIQUETTE}>Dernier import</span>
          <span className="text-[11px] font-semibold">124 tentatives lues</span>
        </span>
        <span className="rounded-full bg-surligneur px-2 py-0.5 text-[8px] font-semibold text-bleu">+12 nouvelles</span>
      </div>
      <div className={`${CARTE} flex flex-col gap-1`}>
        <span className="flex items-baseline justify-between">
          <span className="text-[11px] font-semibold">Objets 3D</span>
          <span className="text-[8px] text-doux">Stanine · 8 dernières</span>
        </span>
        <svg viewBox="0 0 200 64" className="h-14 w-full" aria-hidden>
          {[1, 5, 9].map((n) => (
            <line key={n} x1="0" x2="200" y1={60 - (n / 9) * 56} y2={60 - (n / 9) * 56} stroke="var(--filet)" strokeDasharray="3 3" />
          ))}
          <polyline points={points} fill="none" stroke="var(--bleu)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="visite-courbe" />
          <circle cx="200" cy={60 - (7 / 9) * 56} r="3.5" fill="var(--jaune)" stroke="var(--bleu)" strokeWidth="1.5" />
        </svg>
      </div>
      <div className={`${CARTE} flex flex-col gap-1.5`}>
        <span className="text-[11px] font-semibold">Par épreuve</span>
        {epreuves.map(([nom, v, t]) => (
          <div key={nom} className="flex items-center justify-between gap-2">
            <span className="truncate text-[9px]">{nom}</span>
            <span className="flex items-center gap-1.5">
              <Barres valeur={v} />
              <span className="w-3 font-mono text-[8px] font-semibold">{v}</span>
              <span className="w-9 text-right text-[7px] text-doux">{t}</span>
            </span>
          </div>
        ))}
      </div>
      <span className="mt-auto text-center text-[7px] text-doux">Médiane des 5 dernières · mesurée dès 5 tentatives</span>
    </div>
  );
}

function EcranProgramme() {
  const jours = ["L", "M", "M", "J", "V", "S", "D"];
  const entrainement = [0, 2, 4, 5];
  const seances: [string, string, boolean][] = [
    ["Calcul mental 1 + Grilles", "15 min", true],
    ["Mémoire de travail I", "10 min", true],
    ["Fiche : gestion du stress", "20 min", false],
    ["Vocabulaire anglais", "10 min", false],
  ];
  return (
    <div className="flex h-full flex-col gap-2.5 px-3.5 pt-9 pb-3 text-encre">
      <EnTeteEcran titre="Programme" />
      <div className="rounded-[0.9rem] bg-encre p-2.5 text-sur-encre">
        <span className="text-[8px] font-semibold tracking-wider uppercase opacity-70">Ta date PSY0 · saisie par toi</span>
        <div className="mt-1 flex items-end gap-1.5">
          {["4", "2"].map((c, i) => (
            <span key={i} className="flex h-8 w-6 items-center justify-center rounded-md bg-white/10 font-mono text-[18px] font-bold">
              {c}
            </span>
          ))}
          <span className="pb-1 text-[10px] opacity-80">jours</span>
        </div>
      </div>
      <div className={`${CARTE} flex flex-col gap-2`}>
        <span className="flex items-baseline justify-between">
          <span className="text-[11px] font-semibold">Cette semaine</span>
          <span className="text-[8px] text-doux">2 / 4 séances</span>
        </span>
        <div className="grid grid-cols-7 gap-1">
          {jours.map((j, i) => (
            <span key={i} className="flex flex-col items-center gap-1">
              <span className="text-[8px] text-doux">{j}</span>
              <span
                className={`size-4 rounded-full border ${
                  i === 0 || i === 2 ? "border-bleu bg-bleu" : entrainement.includes(i) ? "border-bleu bg-carte" : "border-filet bg-papier"
                }`}
              />
            </span>
          ))}
        </div>
      </div>
      <div className={`${CARTE} flex flex-col gap-1.5`}>
        {seances.map(([nom, duree, fait]) => (
          <div key={nom} className="flex items-center gap-2">
            <span className={`flex size-3.5 shrink-0 items-center justify-center rounded-full border text-[7px] ${fait ? "border-bleu bg-bleu text-white" : "border-doux"}`}>
              {fait ? "✓" : ""}
            </span>
            <span className={`flex-1 truncate text-[9px] ${fait ? "text-doux line-through" : ""}`}>{nom}</span>
            <span className="text-[8px] text-doux">{duree}</span>
          </div>
        ))}
      </div>
      <span className="mt-auto text-center text-[7px] text-doux">Tes jours, ton rythme · rien d&apos;imposé</span>
    </div>
  );
}

function EcranCours() {
  const fiches: [string, string, string, boolean][] = [
    ["Le déroulé de PSY0", "N1", "6 min", false],
    ["Méthode : Cubes 2D/3D", "N4", "8 min", true],
    ["Préparer l'entretien", "N2", "12 min", true],
    ["Les instruments de base", "N1", "5 min", false],
  ];
  const bord: Record<string, string> = { N1: "border-vert", N2: "border-ocre", N3: "border-ocre", N4: "border-filet" };
  return (
    <div className="flex h-full flex-col gap-2.5 px-3.5 pt-9 pb-3 text-encre">
      <EnTeteEcran titre="Cours" />
      <div className="flex gap-1">
        {["PSY0", "PSY1", "PSY2", "Culture aéro"].map((c, i) => (
          <span key={c} className={`rounded-full px-2 py-1 text-[8px] font-semibold ${i === 0 ? "bg-encre text-sur-encre" : "border border-filet bg-carte"}`}>
            {c}
          </span>
        ))}
      </div>
      {fiches.map(([titre, niveau, duree, premium]) => (
        <div key={titre} className={`${CARTE} flex flex-col gap-1.5`}>
          <span className="flex items-start justify-between gap-2">
            <span className="text-[11px] leading-snug font-semibold">{titre}</span>
            {premium ? <span className="shrink-0 rounded-full bg-jaune px-1.5 py-0.5 text-[7px] font-bold">Premium</span> : null}
          </span>
          <span className="flex items-center gap-1.5">
            <span className={`rounded-full border px-1.5 py-px text-[7px] text-doux ${bord[niveau]}`}>{niveau} · source et date</span>
            <span className="text-[7px] text-doux">{duree}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

function EcranAnglais() {
  return (
    <div className="flex h-full flex-col gap-2.5 px-3.5 pt-9 pb-3 text-encre">
      <EnTeteEcran titre="Anglais" />
      <div className={`${CARTE} flex items-center gap-2.5`}>
        <span className="flex size-11 items-center justify-center rounded-[0.8rem] bg-gradient-to-br from-white to-jaune/60 text-[17px] font-extrabold text-bleu ring-1 ring-filet">
          B2
        </span>
        <span className="flex flex-1 flex-col gap-1">
          <span className="text-[10px] font-semibold">Niveau estimé</span>
          <span className="h-1.5 rounded-full bg-filet">
            <span className="block h-1.5 w-[68%] rounded-full bg-gradient-to-r from-cyan to-bleu" />
          </span>
          <span className="flex justify-between text-[7px] text-doux">
            <span>A2</span>
            <span>B1</span>
            <span className="font-bold text-bleu">B2</span>
            <span>C1</span>
          </span>
        </span>
      </div>
      <div className={`${CARTE} flex flex-col items-center gap-1.5 py-4 text-center`}>
        <span className={ETIQUETTE}>Vocabulaire · à revoir aujourd&apos;hui</span>
        <span className="text-[17px] font-extrabold tracking-tight">Holding pattern</span>
        <span className="rounded-full bg-surligneur px-2 py-0.5 text-[9px]">circuit d&apos;attente</span>
        <span className="mt-1 grid w-full grid-cols-2 gap-1.5">
          <span className="rounded-full border border-encre py-1 text-[8px] font-semibold">À revoir</span>
          <span className="rounded-full bg-encre py-1 text-[8px] font-semibold text-sur-encre">Je savais</span>
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className={`${CARTE} flex flex-col gap-0.5`}>
          <span className={ETIQUETTE}>Écoute</span>
          <span className="text-[10px] font-semibold">Un point météo</span>
        </div>
        <div className={`${CARTE} flex flex-col gap-0.5`}>
          <span className={ETIQUETTE}>Oral</span>
          <span className="text-[10px] font-semibold">Te présenter en 1 min</span>
        </div>
      </div>
    </div>
  );
}
