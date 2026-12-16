"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Logo } from "@/components/ui";
import { CLE_INTRO } from "@/components/vitrine/intro-cockpit-script";
import type { Ciel } from "@/components/vitrine/ciel-3d";

/*
 * En-tête cinématique de la vitrine.
 * Première visite : on est assis dans un cockpit modélisé en 3D, on traverse le pare-brise, on monte à travers les nuages
 * jusqu'au soleil, « MyCadet » apparaît, puis le ciel 3D reste vivant derrière le titre. Visites suivantes : le ciel est là
 * tout de suite. Sans WebGL, un cockpit dessiné en SVG joue la même séquence. Le script de `intro-cockpit-script.ts`,
 * posé par la page juste avant, évite tout clignotement avant React.
 */
const REPERES_3D = { titre: 4400, fin: 6300 };
const REPERES_SECOURS = { sortie: 1300, titre: 2300, fin: 4600 };
/** Durée du fondu de sortie du voile (doit suivre la transition CSS de `.cinematique-voile--sortie`). */
const DUREE_SORTIE = 1100;

type Phase = "chargement" | "cockpit" | "montee" | "titre" | "sortie" | "fin";

export function CinematiqueAccueil({ children }: { children: ReactNode }) {
  const toileRef = useRef<HTMLCanvasElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const cielRef = useRef<Ciel | null>(null);
  const minuteurs = useRef<number[]>([]);
  const [phase, setPhase] = useState<Phase>("chargement");
  const [pret3d, setPret3d] = useState(false);

  /** Rend la page : le titre s'envole, le voile s'efface et le haut de page entre en cascade en même temps. */
  const liberer = (immediat = false) => {
    minuteurs.current.forEach((m) => window.clearTimeout(m));
    minuteurs.current = [];
    document.documentElement.style.overflow = "";
    document.getElementById("intro-cockpit-style")?.remove();
    if (immediat) {
      setPhase("fin");
      return;
    }
    setPhase("sortie");
    minuteurs.current.push(window.setTimeout(() => setPhase("fin"), DUREE_SORTIE));
  };

  useEffect(() => {
    let annule = false;
    let vue = true;
    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    try {
      vue = Boolean(sessionStorage.getItem(CLE_INTRO)) || reduit;
      sessionStorage.setItem(CLE_INTRO, "1");
    } catch {}

    const programmer = (ms: number, f: () => void) => minuteurs.current.push(window.setTimeout(f, ms));

    if (vue) programmer(0, () => liberer(true));
    else document.documentElement.style.overflow = "hidden";

    const sequence3d = () => {
      if (vue || annule) return;
      cielRef.current?.cinematique();
      setPhase("cockpit");
      programmer(REPERES_3D.titre, () => setPhase("titre"));
      programmer(REPERES_3D.fin, liberer);
    };
    const sequenceSecours = () => {
      if (vue || annule) return;
      setPhase("cockpit");
      programmer(REPERES_SECOURS.sortie, () => setPhase("montee"));
      programmer(REPERES_SECOURS.titre, () => setPhase("titre"));
      programmer(REPERES_SECOURS.fin, liberer);
    };

    // La 3D se charge à part ; sans WebGL, le ciel dessiné en CSS et le cockpit SVG prennent le relais.
    import("@/components/vitrine/ciel-3d")
      .then(async ({ creerCiel }) => {
        if (annule || !toileRef.current) return;
        const mobile = window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
        const ciel = await creerCiel(toileRef.current, { mobile });
        if (annule) {
          ciel.detruire();
          return;
        }
        cielRef.current = ciel;
        if (vue) ciel.finir();
        if (reduit) window.setTimeout(() => ciel.actif(false), 300);
        setPret3d(true);
        // Une image pour laisser le cockpit se dessiner avant de lever le rideau.
        requestAnimationFrame(() => requestAnimationFrame(sequence3d));
      })
      .catch(sequenceSecours);

    return () => {
      annule = true;
      minuteurs.current.forEach((m) => window.clearTimeout(m));
      document.documentElement.style.overflow = "";
      cielRef.current?.detruire();
      cielRef.current = null;
    };
  }, []);

  // Le ciel ne tourne que s'il est à l'écran et que l'onglet est visible.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    let visible = true;
    const maj = () => cielRef.current?.actif(visible && !document.hidden && !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const observateur = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      maj();
    });
    observateur.observe(section);
    document.addEventListener("visibilitychange", maj);
    return () => {
      observateur.disconnect();
      document.removeEventListener("visibilitychange", maj);
    };
  }, [pret3d]);

  const passer = () => {
    cielRef.current?.finir();
    liberer();
  };
  const finie = phase === "sortie" || phase === "fin";

  return (
    <section ref={sectionRef} className={`cinematique relative flex min-h-[100svh] flex-col justify-end overflow-hidden ${phase === "fin" || phase === "sortie" ? "" : "cinematique--intro"}`}>
      {/* Ciel de secours (avant la 3D ou sans WebGL), puis la 3D par-dessus. */}
      <div aria-hidden className="cinematique__secours absolute inset-0 z-0" />
      <canvas ref={toileRef} aria-hidden className={`absolute inset-0 z-[1] size-full transition-opacity duration-700 ${pret3d ? "opacity-100" : "opacity-0"}`} />
      <div aria-hidden className="cinematique__degrade absolute inset-0 z-[2]" />

      <div className="relative z-10">{children}</div>

      <div aria-hidden className="cinematique__defiler">
        <span />
      </div>

      {phase !== "fin" ? (
        <div className={`cinematique-voile cinematique-voile--${phase} ${pret3d ? "cinematique-voile--3d" : ""}`}>
          {pret3d ? null : <Cockpit />}
          <div aria-hidden className="cinematique-voile__titre">
            <span className="flex items-center gap-3">
              <Logo taille={52} />
              <span className="text-5xl font-extrabold tracking-tight sm:text-7xl">MyCadet</span>
            </span>
            <span className="cinematique-voile__sous-titre">Prépare ton décollage</span>
          </div>
          {finie ? null : (
            <button type="button" onClick={passer} className="cinematique-voile__passer">
              Passer l&apos;intro
            </button>
          )}
        </div>
      ) : null}
    </section>
  );
}

/** Cockpit de secours (sans WebGL) : silhouette au premier plan : pare-brise, montant central, auvent et écrans allumés. */
function Cockpit() {
  const ecran = (x: number, y: number, l: number, h: number, type: "pfd" | "nd" | "moteur") => (
    <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
      <rect width={l} height={h} rx="8" fill="#060818" stroke="#1d2140" strokeWidth="3" />
      <rect x="6" y="6" width={l - 12} height={h - 12} rx="4" fill="url(#ecran-lueur)" />
      {type === "pfd" ? (
        <>
          <rect x="18" y="14" width={l - 36} height={(h - 28) / 2} fill="#2b3fcf" opacity=".85" />
          <rect x="18" y={14 + (h - 28) / 2} width={l - 36} height={(h - 28) / 2} fill="#6b4f1a" opacity=".85" />
          <path d={`M${l / 2 - 26} ${h / 2} h18 l8 8 l8 -8 h18`} stroke="#ffe16a" strokeWidth="4" fill="none" />
        </>
      ) : type === "nd" ? (
        <>
          <path d={`M14 ${h - 16} A ${l / 2 - 14} ${h - 30} 0 0 1 ${l - 14} ${h - 16}`} stroke="#a7e7f6" strokeWidth="2.5" fill="none" opacity=".8" />
          <path d={`M${l / 2} ${h - 22} L${l / 2 + 30} 30`} stroke="#d46bff" strokeWidth="3" opacity=".8" />
          <circle cx={l / 2} cy={h - 22} r="5" fill="#ffe16a" />
        </>
      ) : (
        <>
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={16 + i * ((l - 32) / 4)} y={h - 20 - (28 + i * 9)} width={(l - 32) / 4 - 10} height={28 + i * 9} fill={i === 3 ? "#ffb35c" : "#5fe3a1"} opacity=".75" rx="2" />
          ))}
        </>
      )}
    </g>
  );
  return (
    <svg className="cinematique-voile__cockpit" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id="cockpit-structure" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#11131f" />
          <stop offset=".6" stopColor="#07080f" />
          <stop offset="1" stopColor="#030308" />
        </linearGradient>
        <linearGradient id="cockpit-rim" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffcf9a" stopOpacity="0" />
          <stop offset=".5" stopColor="#ffcf9a" stopOpacity=".55" />
          <stop offset="1" stopColor="#ffcf9a" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="ecran-lueur" cx=".5" cy=".4" r=".8">
          <stop offset="0" stopColor="#101a4a" />
          <stop offset="1" stopColor="#05070f" />
        </radialGradient>
        <radialGradient id="cockpit-reflet" cx=".5" cy="0" r=".7">
          <stop offset="0" stopColor="#ffcf9a" stopOpacity=".18" />
          <stop offset="1" stopColor="#ffcf9a" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* Structure : tout est plein sauf les deux vitres du pare-brise. */}
      <path
        fillRule="evenodd"
        fill="url(#cockpit-structure)"
        d="M0 0H1600V900H0Z M232 168 Q480 128 772 118 L772 548 Q470 560 168 618 Z M828 118 Q1120 128 1368 168 L1432 618 Q1130 560 828 548 Z"
      />
      <path d="M232 168 Q480 128 772 118 M828 118 Q1120 128 1368 168" stroke="url(#cockpit-rim)" strokeWidth="3" fill="none" />
      <path d="M772 118 L772 548 M828 118 L828 548" stroke="#2a2d44" strokeWidth="3" />
      {/* Auvent et tableau de bord. */}
      <path d="M0 660 Q800 548 1600 660 V900 H0Z" fill="#090a14" />
      <path d="M0 660 Q800 548 1600 660" stroke="#3a3c55" strokeWidth="3" fill="none" />
      <path d="M0 660 Q800 548 1600 660 V700 Q800 600 0 700Z" fill="url(#cockpit-reflet)" />
      {ecran(330, 690, 210, 170, "pfd")}
      {ecran(560, 690, 210, 170, "nd")}
      {ecran(830, 690, 210, 170, "nd")}
      {ecran(1060, 690, 210, 170, "pfd")}
      <g transform="translate(707 640)">{ecran(0, 0, 186, 120, "moteur")}</g>
      {/* Petits voyants. */}
      {[380, 440, 500, 1100, 1160, 1220].map((x, i) => (
        <circle key={x} cx={x} cy="648" r="5" fill={i % 3 === 0 ? "#ffb35c" : "#5fe3a1"} className="cinematique-voile__voyant" style={{ animationDelay: `${i * 0.18}s` }} />
      ))}
    </svg>
  );
}
