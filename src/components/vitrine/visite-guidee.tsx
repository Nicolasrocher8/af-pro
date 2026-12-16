"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Logo } from "@/components/ui";
import { Telephone } from "@/components/vitrine/telephone";

/*
 * Visite guidée de la vitrine : une démo qui se joue comme une vidéo dans le téléphone.
 * Chaque chapitre montre un écran de l'appli avec des données d'exemple : le contenu défile, un doigt touche,
 * les éléments réagissent. On peut mettre en pause, changer de chapitre, et rien ne bouge avec « réduire les animations ».
 */

const DUREE = 6400;

type Ecran = (props: { t: number }) => ReactNode;

const ETAPES: { nom: string; titre: string; texte: string; points: string[]; Ecran: Ecran }[] = [
  {
    nom: "Accueil",
    titre: "Chaque jour, ta séance est prête",
    texte: "Tu ouvres l'appli : elle te dit quoi travailler aujourd'hui, en 10 à 25 minutes.",
    points: ["Tes priorités passent en premier", "Ton indice par étape : un repère, pas une chance de réussite"],
    Ecran: EcranAccueil,
  },
  {
    nom: "Résultats",
    titre: "Tes résultats Pilotest, en clair",
    texte: "Tu importes le fichier exporté depuis Pilotest. AF Pro range tout et te montre ta progression.",
    points: ["Une courbe par épreuve", "Ce qui monte, ce qui baisse", "Tes notes ne sont jamais modifiées"],
    Ecran: EcranResultats,
  },
  {
    nom: "Programme",
    titre: "Ta semaine, à ton rythme",
    texte: "Tu choisis tes jours. AF Pro place des séances courtes et compte les jours jusqu'à tes dates.",
    points: ["Une séance se coche d'un geste", "Aucun reproche si tu fais une pause"],
    Ecran: EcranProgramme,
  },
  {
    nom: "Cours",
    titre: "Des cours dont tu connais la source",
    texte: "Les étapes de la sélection, des méthodes, l'entretien. Chaque fiche dit d'où vient l'information.",
    points: ["Source, date et niveau de fiabilité sur chaque fiche", "Un quiz pour vérifier que tu as retenu"],
    Ecran: EcranCours,
  },
  {
    nom: "Anglais",
    titre: "L'anglais de l'aviation",
    texte: "Un test de niveau, puis du vocabulaire qui revient au bon moment, de l'écoute et de l'oral.",
    points: ["Ton niveau estimé, de A2 à C1", "Des cartes à retourner, comme en vrai"],
    Ecran: EcranAnglais,
  },
];

const TOTAL = DUREE * ETAPES.length;
// Avec « réduire les animations », chaque chapitre reste figé sur un instant parlant.
const INSTANT_FIXE = 3000;

const requeteReduit = "(prefers-reduced-motion: reduce)";
const abonnerReduit = (rappel: () => void) => {
  const m = window.matchMedia(requeteReduit);
  m.addEventListener("change", rappel);
  return () => m.removeEventListener("change", rappel);
};

export function VisiteGuidee() {
  const [horloge, setHorloge] = useState(0);
  const [lecture, setLecture] = useState(true);
  const [aLEcran, setALEcran] = useState(false);
  const reduit = useSyncExternalStore(abonnerReduit, () => window.matchMedia(requeteReduit).matches, () => false);
  const ref = useRef<HTMLDivElement>(null);
  const listeRef = useRef<HTMLDivElement>(null);

  const actif = Math.floor(horloge / DUREE) % ETAPES.length;
  const t = reduit ? INSTANT_FIXE : horloge % DUREE;
  const enCours = lecture && aLEcran && !reduit;

  useEffect(() => {
    const element = ref.current;
    if (!element || !("IntersectionObserver" in window)) return;
    const observateur = new IntersectionObserver(([e]) => setALEcran(e.isIntersecting), { threshold: 0.25 });
    observateur.observe(element);
    return () => observateur.disconnect();
  }, []);

  // L'horloge de la démo n'avance que si elle est à l'écran et en lecture.
  useEffect(() => {
    if (!enCours) return;
    let precedent = performance.now();
    const minuteur = window.setInterval(() => {
      const maintenant = performance.now();
      const dt = Math.min(250, maintenant - precedent);
      precedent = maintenant;
      setHorloge((h) => (h + dt) % TOTAL);
    }, 60);
    return () => window.clearInterval(minuteur);
  }, [enCours]);

  // Sur iPhone, la rangée d'onglets glisse pour garder l'onglet actif visible (sans faire défiler la page).
  useEffect(() => {
    const liste = listeRef.current;
    const onglet = liste?.children[actif] as HTMLElement | undefined;
    if (!liste || !onglet || liste.scrollWidth <= liste.clientWidth) return;
    liste.scrollTo({ left: onglet.offsetLeft - liste.offsetLeft - 20, behavior: "smooth" });
  }, [actif]);

  const choisir = (i: number) => setHorloge(((i + ETAPES.length) % ETAPES.length) * DUREE);
  const etape = ETAPES[actif];
  const Ecran = etape.Ecran;

  return (
    // Sur iPhone : chapitres, téléphone, puis explication. Sur grand écran : téléphone à droite.
    <div ref={ref} className="grid min-w-0 items-start gap-6 md:grid-cols-[1fr_auto] md:grid-rows-[auto_1fr] md:gap-x-14 md:gap-y-6">
      <div ref={listeRef} role="tablist" aria-label="Chapitres de la démo" className="-mx-5 flex min-w-0 gap-2 overflow-x-auto px-5 pb-1 md:col-start-1 md:row-start-1 md:mx-0 md:flex-col md:overflow-visible md:px-0">
        {ETAPES.map((e, i) => {
          const estActif = i === actif;
          const remplissage = i < actif ? 1 : estActif ? t / DUREE : 0;
          return (
            <button
              key={e.nom}
              type="button"
              role="tab"
              id={`visite-onglet-${i}`}
              aria-selected={estActif}
              aria-controls="visite-panneau"
              onClick={() => choisir(i)}
              className={`relative shrink-0 overflow-hidden rounded-full border px-4 py-2.5 text-left text-sm transition-all duration-300 md:rounded-[1.4rem] md:px-5 md:py-4 ${
                estActif ? "border-encre bg-carte shadow-[0_10px_30px_-16px_rgba(29,29,50,0.55)] md:translate-x-1" : "border-filet bg-carte/50 hover:border-encre/40"
              }`}
            >
              <span className="flex items-center gap-3">
                <span className={`hidden font-mono text-xs md:inline ${estActif ? "text-bleu" : "text-doux"}`}>0{i + 1}</span>
                <span className="font-semibold">{e.nom}</span>
                <span className="hidden truncate text-sm font-normal text-doux md:inline">· {e.titre}</span>
              </span>
              <span aria-hidden className="absolute bottom-0 left-0 h-[3px] bg-bleu" style={{ width: `${remplissage * 100}%`, opacity: estActif ? 1 : 0.35 }} />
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
                <span aria-hidden className="mt-[3px] flex size-4 shrink-0 items-center justify-center rounded-full bg-jaune text-[10px] font-bold text-encre">
                  ✓
                </span>
                {p}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="row-start-2 flex flex-col items-center gap-4 md:sticky md:top-24 md:col-start-2 md:row-span-2 md:row-start-1">
        {/* Toucher le téléphone met en pause ou relance, comme une vidéo (le bouton Pause fait de même au clavier). */}
        <div onClick={() => setLecture((l) => !l)} className="cursor-pointer">
          <Telephone largeur={270}>
            <div className="relative flex h-full flex-col overflow-hidden">
              {/* Barre d'état : le contenu défile dessous, comme sur un vrai téléphone. */}
              <div aria-hidden className="absolute inset-x-0 top-0 z-[15] h-11 bg-gradient-to-b from-papier from-60% to-transparent">
                <span className="absolute top-[9px] left-6 text-[10px] font-semibold text-encre">9:41</span>
                <span className="absolute top-[11px] right-6 flex items-center gap-1">
                  <span className="h-[7px] w-3 rounded-[2px] border border-encre/70" />
                </span>
              </div>
              {/* Barres de chapitre, comme une story. */}
              <div aria-hidden className="absolute top-[31px] right-4 left-4 z-20 flex gap-1">
                {ETAPES.map((e, i) => (
                  <span key={e.nom} className="h-[2.5px] flex-1 overflow-hidden rounded-full bg-encre/15">
                    <span className="block h-full rounded-full bg-encre/70" style={{ width: `${(i < actif ? 1 : i === actif ? t / DUREE : 0) * 100}%` }} />
                  </span>
                ))}
              </div>
              <div key={actif} className="visite-ecran relative flex h-full flex-col">
                <Ecran t={t} />
              </div>
              {!lecture && !reduit ? (
                <span aria-hidden className="absolute inset-0 z-30 flex items-center justify-center bg-encre/25 backdrop-blur-[2px]">
                  <span className="flex size-14 items-center justify-center rounded-full bg-white/90 text-2xl text-encre shadow-lg">▶</span>
                </span>
              ) : null}
            </div>
          </Telephone>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => choisir(actif - 1)} aria-label="Chapitre précédent" className="flex size-10 items-center justify-center rounded-full border border-filet bg-carte text-base hover:border-encre">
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
          <button type="button" onClick={() => choisir(actif + 1)} aria-label="Chapitre suivant" className="flex size-10 items-center justify-center rounded-full border border-filet bg-carte text-base hover:border-encre">
            ⏭
          </button>
        </div>
        <p className="text-center text-xs text-doux">Données d&apos;exemple · aucun vrai candidat</p>
      </div>
    </div>
  );
}

/* ---------- Outils de mise en scène ---------- */

const prog = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));

type Geste = { t: number; x: number; y: number; appui?: boolean };

/** Le doigt qui se déplace et touche l'écran. Les positions sont en pixels dans l'écran du téléphone. */
function Doigt({ t, gestes }: { t: number; gestes: Geste[] }) {
  const passes = gestes.filter((g) => g.t <= t);
  if (!passes.length) return null;
  const g = passes[passes.length - 1];
  const fin = gestes[gestes.length - 1].t + 700;
  if (t > fin) return null;
  const appui = gestes.some((x) => x.appui && t >= x.t && t < x.t + 380);
  return (
    <span aria-hidden className="visite-doigt" style={{ left: g.x, top: g.y }}>
      <span className={`visite-doigt__point ${appui ? "visite-doigt__point--appui" : ""}`} />
      {appui ? <span className="visite-doigt__onde" /> : null}
    </span>
  );
}

/** Le contenu de l'écran glisse comme si on faisait défiler avec le doigt. */
function Defile({ y, children }: { y: number; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2.5 transition-transform duration-[900ms] ease-[cubic-bezier(.4,0,.2,1)]" style={{ transform: `translateY(${-y}px)` }}>
      {children}
    </div>
  );
}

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

function Bulle({ visible, children }: { visible: boolean; children: ReactNode }) {
  return (
    <span
      className={`pointer-events-none absolute right-3 bottom-4 left-3 z-20 rounded-full bg-encre px-3 py-2 text-center text-[10px] font-semibold text-sur-encre shadow-lg transition-all duration-300 ${
        visible ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
      }`}
    >
      {children}
    </span>
  );
}

const ECRAN = "relative flex h-full flex-col px-3.5 pt-11 pb-3 text-encre";
const CARTE = "rounded-[0.9rem] border border-filet bg-carte p-2.5 transition-all duration-300";
const ETIQUETTE = "text-[8px] font-semibold tracking-wider text-ocre uppercase";

function Barres({ valeur }: { valeur: number }) {
  const couleur = (i: number) => (i < 3 ? "bg-stanine-bas" : i < 6 ? "bg-stanine-moyen" : "bg-stanine-haut");
  return (
    <span className="flex gap-[1.5px]">
      {Array.from({ length: 9 }, (_, i) => (
        <span key={i} className={`h-[7px] w-[3px] rounded-[1px] transition-colors duration-200 ${i < valeur ? couleur(i) : "bg-filet"}`} />
      ))}
    </span>
  );
}

/* ---------- Chapitre 1 : l'accueil ---------- */

function EcranAccueil({ t }: { t: number }) {
  const lancee = t >= 1900;
  const appuiSeance = t >= 1700 && t < 2050;
  const aptitudes: [string, number][] = [
    ["Vision spatiale", 7],
    ["Attention et vitesse", 6],
    ["Raisonnement numérique", 5],
    ["Mémoire de travail", 3],
  ];
  const priorite = t >= 4950;
  return (
    <div className={ECRAN}>
      <Defile y={t >= 3500 ? 150 : 0}>
        <div className="flex items-center gap-1.5">
          <Logo taille={16} />
          <span className="text-[13px] font-semibold">AF Pro</span>
        </div>
        <p className="text-[22px] leading-tight font-extrabold tracking-tight">Salut Léa</p>
        <div className={`${CARTE} flex flex-col gap-1.5 ${lancee ? "border-encre bg-encre text-sur-encre" : ""} ${appuiSeance ? "scale-[0.97]" : ""}`}>
          <span className={`${ETIQUETTE} ${lancee ? "!text-jaune" : ""}`}>{lancee ? "C'est parti" : "Séance du jour"}</span>
          <span className="text-[12px] leading-snug font-semibold">15 min · Calcul mental, Cubes 2D/3D</span>
          <span className={`h-1 overflow-hidden rounded-full ${lancee ? "bg-white/15" : "bg-filet"}`}>
            <span className="block h-full rounded-full bg-jaune transition-[width] duration-300" style={{ width: `${prog(t, 2000, 3300) * 33}%` }} />
          </span>
          <span className={`text-[8px] ${lancee ? "opacity-70" : "text-doux"}`}>{lancee ? "Exercice 1 sur 3" : "Proposée selon tes priorités"}</span>
        </div>
        <div className={`${CARTE} flex flex-col gap-2`}>
          <span className="flex items-baseline justify-between">
            <span className="text-[11px] font-semibold">Préparation par étape</span>
            <span className="text-[7px] text-doux">repère, pas une prédiction</span>
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                ["PSY0", 72],
                ["PSY1", 64],
                ["PSY2", 58],
              ] as const
            ).map(([nom, v]) => (
              <div key={nom} className="flex flex-col gap-1 rounded-md border border-filet p-1.5">
                <span className={ETIQUETTE}>{nom}</span>
                <span className="font-mono text-[17px] leading-none font-semibold">{v}</span>
                <span className="h-1 rounded-full bg-filet">
                  <span className="block h-1 rounded-full bg-bleu" style={{ width: `${v}%` }} />
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className={`${CARTE} flex flex-col gap-2`}>
          <span className="text-[11px] font-semibold">Tes aptitudes</span>
          {aptitudes.map(([nom, v]) => {
            const cible = nom === "Mémoire de travail";
            return (
              <div key={nom} className={`-mx-1 flex items-center justify-between gap-2 rounded-md px-1 py-0.5 transition-colors duration-300 ${cible && priorite ? "bg-surligneur" : ""}`}>
                <span className="truncate text-[9px]">{nom}</span>
                <span className="flex items-center gap-1.5">
                  <Barres valeur={v} />
                  <span className="w-3 font-mono text-[8px] font-semibold">{v}</span>
                </span>
              </div>
            );
          })}
          <span className={`text-[8px] font-semibold text-bleu transition-opacity duration-300 ${priorite ? "opacity-100" : "opacity-0"}`}>→ Mémoire de travail : ta priorité cette semaine</span>
        </div>
      </Defile>
      <Doigt
        t={t}
        gestes={[
          { t: 900, x: 150, y: 150 },
          { t: 1700, x: 150, y: 150, appui: true },
          { t: 3100, x: 200, y: 420 },
          { t: 3400, x: 200, y: 300 },
          { t: 4300, x: 100, y: 470 },
          { t: 4800, x: 100, y: 470, appui: true },
        ]}
      />
      <Bulle visible={t >= 2000 && t < 3200}>Séance lancée · 15 min</Bulle>
    </div>
  );
}

/* ---------- Chapitre 2 : les résultats ---------- */

function EcranResultats({ t }: { t: number }) {
  const importe = t >= 1500;
  const epreuves: [string, number, string][] = [
    ["Objets 3D", 7, "↗ +1"],
    ["Calcul mental 1", 6, "→ stable"],
    ["Grilles de calculs", 5, "↗ +1"],
    ["Mémoire de travail I", 3, "↘ −1"],
  ];
  const courbe = [3, 4, 4, 5, 5, 6, 6, 7];
  const points = courbe.map((v, i) => `${(i / (courbe.length - 1)) * 200},${60 - (v / 9) * 56}`).join(" ");
  const trace = prog(t, 1600, 3000);
  const choisie = t >= 5000;
  return (
    <div className={ECRAN}>
      <Defile y={t >= 3200 ? 105 : 0}>
        <EnTeteEcran titre="Résultats" />
        <div className={`${CARTE} flex flex-col gap-1.5`}>
          <span className="flex items-center justify-between">
            <span className="flex flex-col">
              <span className={ETIQUETTE}>{importe ? "Dernier import" : "Import du fichier"}</span>
              <span className="text-[11px] font-semibold">{importe ? "124 tentatives lues" : "historique.csv"}</span>
            </span>
            {importe ? (
              <span className="visite-pop rounded-full bg-surligneur px-2 py-0.5 text-[8px] font-semibold text-bleu">+12 nouvelles</span>
            ) : (
              <span className="font-mono text-[9px] text-doux">{Math.round(prog(t, 200, 1400) * 100)} %</span>
            )}
          </span>
          {!importe ? (
            <span className="h-1 overflow-hidden rounded-full bg-filet">
              <span className="block h-full rounded-full bg-bleu" style={{ width: `${prog(t, 200, 1400) * 100}%` }} />
            </span>
          ) : null}
        </div>
        <div className={`${CARTE} flex flex-col gap-1`}>
          <span className="flex items-baseline justify-between">
            <span className="text-[11px] font-semibold">Objets 3D</span>
            <span className="text-[8px] text-doux">8 dernières tentatives</span>
          </span>
          <svg viewBox="0 0 200 64" className="h-14 w-full" aria-hidden>
            {[1, 5, 9].map((n) => (
              <line key={n} x1="0" x2="200" y1={60 - (n / 9) * 56} y2={60 - (n / 9) * 56} stroke="var(--filet)" strokeDasharray="3 3" />
            ))}
            <polyline points={points} pathLength={1} fill="none" stroke="var(--bleu)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1" strokeDashoffset={1 - trace} />
            {trace >= 1 ? <circle cx="200" cy={60 - (7 / 9) * 56} r="3.5" fill="var(--jaune)" stroke="var(--bleu)" strokeWidth="1.5" className="visite-pop" /> : null}
          </svg>
          <span className={`text-[8px] font-semibold text-vert transition-opacity duration-300 ${trace >= 1 ? "opacity-100" : "opacity-0"}`}>Tendance : en hausse</span>
        </div>
        <div className={`${CARTE} flex flex-col gap-1.5`}>
          <span className="text-[11px] font-semibold">Par épreuve</span>
          {epreuves.map(([nom, v, tendance], i) => {
            const cible = i === 3;
            return (
              <div key={nom} className={`-mx-1 flex items-center justify-between gap-2 rounded-md px-1 py-0.5 transition-colors duration-300 ${cible && choisie ? "bg-surligneur" : ""}`}>
                <span className="truncate text-[9px]">{nom}</span>
                <span className="flex items-center gap-1.5">
                  <Barres valeur={Math.round(v * prog(t, 3400 + i * 220, 4000 + i * 220))} />
                  <span className="w-3 font-mono text-[8px] font-semibold">{v}</span>
                  <span className="w-9 text-right text-[7px] text-doux">{tendance}</span>
                </span>
              </div>
            );
          })}
        </div>
        <span className="text-center text-[7px] text-doux">Stanines affichées telles quelles · jamais modifiées</span>
      </Defile>
      <Doigt
        t={t}
        gestes={[
          { t: 3300, x: 190, y: 420 },
          { t: 3500, x: 190, y: 330 },
          { t: 4400, x: 90, y: 412 },
          { t: 4900, x: 90, y: 412, appui: true },
        ]}
      />
      <Bulle visible={t >= 5050}>Ajoutée à tes priorités de la semaine</Bulle>
    </div>
  );
}

/* ---------- Chapitre 3 : le programme ---------- */

function EcranProgramme({ t }: { t: number }) {
  const jours = ["L", "M", "M", "J", "V", "S", "D"];
  const coche = t >= 1950;
  const jeudi = t >= 4350;
  const entrainement = jeudi ? [0, 2, 3, 4, 5] : [0, 2, 4, 5];
  const faits = coche ? [0, 2] : [0];
  const seances: [string, string][] = [
    ["Calcul mental 1 + Grilles", "15 min"],
    ["Mémoire de travail I", "10 min"],
    ["Fiche : gérer son stress", "20 min"],
    ["Vocabulaire anglais", "10 min"],
  ];
  const seancesFaites = coche ? [true, true, false, false] : [true, false, false, false];
  return (
    <div className={ECRAN}>
      <Defile y={0}>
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
            <span className="text-[8px] text-doux">
              {seancesFaites.filter(Boolean).length} / {entrainement.length} séances
            </span>
          </span>
          <div className="grid grid-cols-7 gap-1">
            {jours.map((j, i) => (
              <span key={i} className="flex flex-col items-center gap-1">
                <span className="text-[8px] text-doux">{j}</span>
                <span
                  className={`size-4 rounded-full border transition-all duration-300 ${
                    faits.includes(i) ? "border-bleu bg-bleu" : entrainement.includes(i) ? "border-bleu bg-carte" : "border-filet bg-papier"
                  } ${i === 3 && t >= 4150 && t < 4500 ? "scale-75" : ""}`}
                />
              </span>
            ))}
          </div>
          <span className="text-[7px] text-doux">Touche un jour pour l&apos;ajouter ou le retirer</span>
        </div>
        <div className={`${CARTE} flex flex-col gap-1.5`}>
          <span className="text-[11px] font-semibold">Séances proposées</span>
          {seances.map(([nom, duree], i) => {
            const fait = seancesFaites[i];
            return (
              <div key={nom} className={`flex items-center gap-2 rounded-md transition-transform duration-200 ${i === 1 && t >= 1750 && t < 2050 ? "scale-[0.97]" : ""}`}>
                <span className={`flex size-3.5 shrink-0 items-center justify-center rounded-full border text-[7px] transition-colors duration-300 ${fait ? "border-bleu bg-bleu text-white" : "border-doux"}`}>
                  {fait ? "✓" : ""}
                </span>
                <span className={`flex-1 truncate text-[9px] transition-colors duration-300 ${fait ? "text-doux line-through" : ""}`}>{nom}</span>
                <span className="text-[8px] text-doux">{duree}</span>
              </div>
            );
          })}
        </div>
        <span className="text-center text-[7px] text-doux">Tes jours, ton rythme · rien d&apos;imposé</span>
      </Defile>
      <Doigt
        t={t}
        gestes={[
          { t: 1000, x: 40, y: 338 },
          { t: 1750, x: 40, y: 338, appui: true },
          { t: 3400, x: 113, y: 218 },
          { t: 4150, x: 113, y: 218, appui: true },
        ]}
      />
      <Bulle visible={t >= 2050 && t < 3300}>Bravo, séance cochée</Bulle>
      <Bulle visible={t >= 4450}>Jeudi ajouté à tes jours</Bulle>
    </div>
  );
}

/* ---------- Chapitre 4 : les cours ---------- */

function EcranCours({ t }: { t: number }) {
  const fiches: [string, string, string, boolean][] = [
    ["Le déroulé de PSY0", "N1", "6 min", false],
    ["Méthode : Cubes 2D/3D", "N4", "8 min", true],
    ["Préparer l'entretien", "N2", "12 min", true],
    ["Les instruments de base", "N1", "5 min", false],
  ];
  const bord: Record<string, string> = { N1: "border-vert", N2: "border-ocre", N3: "border-ocre", N4: "border-filet" };
  const ouverte = t >= 1900;
  const quiz = t >= 4700;
  const reponse = t >= 5600;
  return (
    <div className={`${ECRAN} overflow-hidden`}>
      <div className="flex h-full w-[200%] transition-transform duration-500 ease-[cubic-bezier(.4,0,.2,1)]" style={{ transform: `translateX(${ouverte ? "-50%" : "0"})` }}>
        {/* Liste des fiches */}
        <div className="flex w-1/2 flex-col gap-2.5 pr-3.5">
          <EnTeteEcran titre="Cours" />
          <div className="flex gap-1">
            {["PSY0", "PSY1", "PSY2", "Culture aéro"].map((c, i) => (
              <span key={c} className={`rounded-full px-2 py-1 text-[8px] font-semibold ${i === 0 ? "bg-encre text-sur-encre" : "border border-filet bg-carte"}`}>
                {c}
              </span>
            ))}
          </div>
          {fiches.map(([titre, niveau, duree, premium], i) => (
            <div key={titre} className={`${CARTE} flex flex-col gap-1.5 ${i === 0 && t >= 1600 && t < 1950 ? "scale-[0.97] border-encre" : ""}`}>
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
        {/* Fiche ouverte (texte schématisé) */}
        <div className="flex w-1/2 flex-col gap-2.5 pl-3.5">
          <Defile y={t >= 3500 && !quiz ? 70 : quiz ? 150 : 0}>
            <span className="text-[10px] font-semibold text-bleu">← Cours</span>
            <p className="text-[19px] leading-tight font-extrabold tracking-tight">Le déroulé de PSY0</p>
            <div className={`${CARTE} flex flex-col gap-1 border-l-4 border-l-vert`}>
              <span className={ETIQUETTE}>Fiabilité N1</span>
              <span className="text-[9px] leading-snug">Fait officiel ou documenté. La source et la date sont affichées ici, en tête de fiche.</span>
            </div>
            {[92, 100, 84, 96, 70, 100, 88, 60].map((l, i) => (
              <span key={i} className="h-[6px] rounded-full bg-filet" style={{ width: `${l}%` }} />
            ))}
            <div className={`${CARTE} flex flex-col gap-1.5 ${quiz ? "border-encre" : ""} ${t >= 4500 && t < 4800 ? "scale-[0.97]" : ""}`}>
              <span className="flex items-center justify-between">
                <span className="text-[11px] font-semibold">{quiz ? "Question 1" : "Quiz de la fiche"}</span>
                <span className="text-[8px] text-doux">{quiz ? "corrigé tout de suite" : "→"}</span>
              </span>
              {quiz
                ? [0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className={`flex items-center gap-1.5 rounded-md border px-1.5 py-1 transition-colors duration-300 ${reponse && i === 1 ? "border-vert bg-vert/10" : "border-filet"}`}
                    >
                      <span className={`size-2.5 rounded-full border ${reponse && i === 1 ? "border-vert bg-vert" : "border-doux"}`} />
                      <span className="h-[5px] rounded-full bg-filet" style={{ width: `${[60, 72, 50][i]}%` }} />
                    </span>
                  ))
                : null}
            </div>
          </Defile>
        </div>
      </div>
      <Doigt
        t={t}
        gestes={[
          { t: 900, x: 120, y: 175 },
          { t: 1600, x: 120, y: 175, appui: true },
          { t: 3000, x: 200, y: 460 },
          { t: 3300, x: 200, y: 360 },
          { t: 4000, x: 130, y: 440 },
          { t: 4500, x: 130, y: 440, appui: true },
          { t: 5200, x: 110, y: 430 },
          { t: 5500, x: 110, y: 430, appui: true },
        ]}
      />
      <Bulle visible={reponse}>Bonne réponse ✓</Bulle>
    </div>
  );
}

/* ---------- Chapitre 5 : l'anglais ---------- */

function CarteMot({ recto, verso, exemple, retournee, partie }: { recto: string; verso: string; exemple: string; retournee: boolean; partie: boolean }) {
  return (
    <div className={`visite-carte ${partie ? "visite-carte--partie" : ""}`}>
      <div className={`visite-carte__interieur ${retournee ? "visite-carte__interieur--retournee" : ""}`}>
        <div className="visite-carte__face flex flex-col items-center justify-center gap-1.5 rounded-[0.9rem] border border-filet bg-carte p-3 text-center">
          <span className={ETIQUETTE}>Touche pour retourner</span>
          <span className="text-[17px] font-extrabold tracking-tight">{recto}</span>
        </div>
        <div className="visite-carte__face visite-carte__face--dos flex flex-col items-center justify-center gap-1.5 rounded-[0.9rem] border border-encre bg-carte p-3 text-center">
          <span className="rounded-full bg-surligneur px-2 py-0.5 text-[11px] font-semibold">{verso}</span>
          <span className="text-[8px] leading-snug text-doux italic">{exemple}</span>
        </div>
      </div>
    </div>
  );
}

function EcranAnglais({ t }: { t: number }) {
  const niveau = prog(t, 200, 1400);
  const deuxieme = t >= 3700;
  return (
    <div className={ECRAN}>
      <Defile y={0}>
        <EnTeteEcran titre="Anglais" />
        <div className={`${CARTE} flex items-center gap-2.5`}>
          <span className="flex size-11 items-center justify-center rounded-[0.8rem] bg-gradient-to-br from-white to-jaune/60 text-[17px] font-extrabold text-bleu ring-1 ring-filet">
            {niveau >= 1 ? "B2" : "…"}
          </span>
          <span className="flex flex-1 flex-col gap-1">
            <span className="text-[10px] font-semibold">Niveau estimé</span>
            <span className="h-1.5 rounded-full bg-filet">
              <span className="block h-1.5 rounded-full bg-gradient-to-r from-cyan to-bleu" style={{ width: `${niveau * 68}%` }} />
            </span>
            <span className="flex justify-between text-[7px] text-doux">
              <span>A2</span>
              <span>B1</span>
              <span className={niveau >= 1 ? "font-bold text-bleu" : ""}>B2</span>
              <span>C1</span>
            </span>
          </span>
        </div>
        <span className={ETIQUETTE}>Vocabulaire · à revoir aujourd&apos;hui</span>
        <div className="relative h-[118px]">
          <CarteMot recto="holding point" verso="point d'attente" exemple="« Hold short at the holding point. »" retournee={t >= 2150 && !deuxieme} partie={deuxieme} />
          {deuxieme ? <CarteMot recto="flaps" verso="volets" exemple="« Set flaps for take-off. »" retournee={t >= 4850} partie={false} /> : null}
        </div>
        <span className="grid grid-cols-2 gap-1.5">
          <span className="rounded-full border border-encre py-1.5 text-center text-[9px] font-semibold">À revoir</span>
          <span className={`rounded-full bg-encre py-1.5 text-center text-[9px] font-semibold text-sur-encre transition-transform duration-200 ${t >= 3400 && t < 3700 ? "scale-95" : ""}`}>Je savais</span>
        </span>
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
      </Defile>
      <Doigt
        t={t}
        gestes={[
          { t: 1500, x: 128, y: 250 },
          { t: 2000, x: 128, y: 250, appui: true },
          { t: 2900, x: 190, y: 362 },
          { t: 3400, x: 190, y: 362, appui: true },
          { t: 4200, x: 128, y: 250 },
          { t: 4700, x: 128, y: 250, appui: true },
        ]}
      />
      <Bulle visible={t >= 3550 && t < 4500}>Bien joué · elle reviendra plus tard</Bulle>
    </div>
  );
}
