/*
 * Intro au lancement de l'appli (espace connecté) : un avion stylisé traverse un ciel bleu,
 * puis ses pièces se détachent et deviennent les lettres de « MyCadet ».
 * Tout est en CSS et SVG : l'animation démarre avant même que React se charge, puis l'écran se retire seul.
 * Elle se joue une fois par ouverture (session du navigateur) ; avec « réduire les animations », le nom s'affiche simplement.
 */

const CLE = "mycadet-intro";
const SCRIPT = `(function(){try{if(sessionStorage.getItem("${CLE}"))document.documentElement.classList.add("lancement-vu");else sessionStorage.setItem("${CLE}","1");}catch(e){}})();`;

// Chaque pièce de l'avion rejoint une lettre : décalage (dx, dy) depuis la pièce jusqu'au centre de sa lettre.
const PIECES: { cle: string; dx: number; dy: number; r: number; forme: React.ReactNode }[] = [
  { cle: "empennage", dx: -24, dy: 4, r: -40, forme: <path d="M138 94 L126 94 L113 75 L120 75 Z M138 106 L126 106 L113 125 L120 125 Z" /> },
  { cle: "queue", dx: 10, dy: 4, r: 30, forme: <path d="M152 92 L118 97.5 L118 102.5 L152 108 Z" /> },
  { cle: "aile-haute", dx: 5, dy: 38, r: -25, forme: <path d="M212 92 L180 92 L146 38 L162 38 Z" /> },
  { cle: "aile-basse", dx: 40, dy: -30, r: 25, forme: <path d="M212 108 L180 108 L146 162 L162 162 Z" /> },
  {
    cle: "reacteurs",
    dx: 62,
    dy: 4,
    r: 60,
    forme: (
      <>
        <rect x="178" y="60" width="18" height="8" rx="4" />
        <rect x="178" y="132" width="18" height="8" rx="4" />
      </>
    ),
  },
  { cle: "fuselage", dx: 76, dy: 4, r: 0, forme: <rect x="150" y="92" width="114" height="16" rx="8" /> },
  { cle: "nez", dx: 29, dy: 4, r: 20, forme: <path d="M262 92 L286 92 Q306 100 286 108 L262 108 Z" /> },
];

// Lettres de « MyCadet » (x de départ, en unités du dessin).
const LETTRES: [string, number][] = [
  ["M", 74],
  ["y", 128],
  ["C", 160],
  ["a", 200],
  ["d", 233],
  ["e", 268],
  ["t", 300],
];

export function EcranLancement() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />
      <div className="lancement" aria-hidden="true">
        <span className="lancement__soleil" />
        <span className="lancement__nuage lancement__nuage--1" />
        <span className="lancement__nuage lancement__nuage--2" />
        <span className="lancement__nuage lancement__nuage--3" />
        <svg className="lancement__scene" viewBox="56 24 288 152">
          <defs>
            <linearGradient id="lancement-trainee" x1="0" x2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="1" stopColor="#fff" stopOpacity=".85" />
            </linearGradient>
          </defs>
          <g className="lancement__avion">
            <rect className="lancement__trainee" x="-180" y="98" width="298" height="4" rx="2" fill="url(#lancement-trainee)" />
            {PIECES.map((p, i) => (
              <g
                key={p.cle}
                className="lancement__piece"
                style={{ "--dx": `${p.dx}px`, "--dy": `${p.dy}px`, "--r": `${p.r}deg`, animationDelay: `${1.05 + i * 0.045}s` } as React.CSSProperties}
              >
                {p.forme}
              </g>
            ))}
          </g>
          <g className="lancement__nom">
            {LETTRES.map(([l, x], i) => (
              <text key={i} x={x} y="122" className={`lancement__lettre ${i < 2 ? "lancement__my" : ""}`} style={{ animationDelay: `${1.3 + i * 0.06}s` }}>
                {l}
              </text>
            ))}
          </g>
          <path className="lancement__trait" d="M76 140 Q200 150 324 136" pathLength={1} />
        </svg>
      </div>
    </>
  );
}
