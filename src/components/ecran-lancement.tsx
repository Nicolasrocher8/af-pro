/*
 * Intro au lancement de l'appli (espace connecté) : un avion stylisé traverse un ciel bleu,
 * puis ses pièces se détachent et deviennent les lettres de « MyCadet ».
 * Tout est en CSS et SVG : l'animation démarre avant même que React se charge, puis l'écran se retire seul.
 * Elle se joue une fois par ouverture (session du navigateur) ; avec « réduire les animations », le nom s'affiche simplement.
 */

const CLE = "mycadet-intro";
const SCRIPT = `(function(){try{if(sessionStorage.getItem("${CLE}"))document.documentElement.classList.add("lancement-vu");else sessionStorage.setItem("${CLE}","1");}catch(e){}})();`;

// Avion de ligne vu de dessus, nez à droite. Chaque pièce rejoint une lettre :
// décalage (dx, dy) depuis le centre de la pièce jusqu'au centre de sa lettre.
const PIECES: { cle: string; dx: number; dy: number; r: number; forme: React.ReactNode }[] = [
  {
    cle: "empennage",
    dx: -23,
    dy: 4,
    r: -40,
    forme: <path d="M141 96 L127 96 L111 73 L119 72 Z M141 104 L127 104 L111 127 L119 128 Z" />,
  },
  {
    cle: "queue",
    dx: 15,
    dy: 4,
    r: 30,
    forme: (
      <>
        <path d="M154 93 Q130 95 113 100 Q130 105 154 107 Z" />
        <path className="lancement__ombre-piece" d="M144 99.2 L110 99.6 L110 100.4 L144 100.8 Z" />
      </>
    ),
  },
  { cle: "aile-haute", dx: 1, dy: 41, r: -25, forme: <path d="M217 93 L192 93 L153 39 L150 33 L157 33 L164 39 Z" /> },
  { cle: "aile-basse", dx: 36, dy: -33, r: 25, forme: <path d="M217 107 L192 107 L153 161 L150 167 L157 167 L164 161 Z" /> },
  {
    cle: "reacteurs",
    dx: 62,
    dy: 4,
    r: 60,
    forme: (
      <>
        <rect x="177" y="61" width="23" height="10" rx="5" />
        <rect x="177" y="129" width="23" height="10" rx="5" />
        <rect className="lancement__ombre-piece" x="196" y="62.5" width="3" height="7" rx="1.5" />
        <rect className="lancement__ombre-piece" x="196" y="130.5" width="3" height="7" rx="1.5" />
      </>
    ),
  },
  {
    cle: "fuselage",
    dx: 74,
    dy: 4,
    r: 0,
    forme: (
      <>
        <path d="M150 92.6 L270 92 L270 108 L150 107.4 Z" />
        <rect className="lancement__lisere" x="158" y="99.1" width="112" height="1.8" rx=".9" />
      </>
    ),
  },
  {
    cle: "nez",
    dx: 26,
    dy: 4,
    r: 20,
    forme: (
      <>
        <path d="M268 92 C289 92 303 95 309 100 C303 105 289 108 268 108 Z" />
        <path className="lancement__vitres" d="M291 95.6 Q300 97.6 302.5 100 Q300 102.4 291 104.4 Q293.5 100 291 95.6 Z" />
        <rect className="lancement__lisere" x="268" y="99.1" width="16" height="1.8" rx=".9" />
      </>
    ),
  },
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
        <span className="lancement__voile-haut" />
        <span className="lancement__nuage lancement__nuage--loin" />
        <span className="lancement__nuage lancement__nuage--1" />
        <span className="lancement__nuage lancement__nuage--2" />
        <span className="lancement__nuage lancement__nuage--3" />
        <svg className="lancement__scene" viewBox="56 24 288 152">
          <defs>
            <linearGradient id="lancement-trainee" x1="0" x2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="1" stopColor="#fff" stopOpacity=".85" />
            </linearGradient>
            {/* Lumière du soleil venue d'en haut à droite : dessus clair, dessous gris bleuté. */}
            <linearGradient id="lancement-coque" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset=".55" stopColor="#f1f5fb" />
              <stop offset="1" stopColor="#c9d6ea" />
            </linearGradient>
            <linearGradient id="lancement-reflet" x1="0" x2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset=".5" stopColor="#fff" stopOpacity=".95" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <clipPath id="lancement-lettres">
              {LETTRES.map(([l, x], i) => (
                <text key={i} x={x} y="122" className="lancement__lettre-forme">
                  {l}
                </text>
              ))}
            </clipPath>
          </defs>
          {/* Ombre de l'avion sur la couche de nuages, loin en dessous. */}
          <ellipse className="lancement__ombre" cx="225" cy="168" rx="70" ry="9" />
          <g className="lancement__avion">
            <rect className="lancement__trainee" x="-200" y="65" width="378" height="1.6" rx=".8" fill="url(#lancement-trainee)" />
            <rect className="lancement__trainee" x="-200" y="133.4" width="378" height="1.6" rx=".8" fill="url(#lancement-trainee)" />
            {PIECES.map((p, i) => (
              <g
                key={p.cle}
                className="lancement__piece"
                style={{ "--dx": `${p.dx}px`, "--dy": `${p.dy}px`, "--r": `${p.r}deg`, animationDelay: `${1.12 + i * 0.05}s` } as React.CSSProperties}
              >
                {p.forme}
              </g>
            ))}
          </g>
          <g className="lancement__nom">
            {LETTRES.map(([l, x], i) => (
              <text key={i} x={x} y="122" className={`lancement__lettre ${i < 2 ? "lancement__my" : ""}`} style={{ animationDelay: `${1.34 + i * 0.065}s` }}>
                {l}
              </text>
            ))}
          </g>
          {/* Reflet de lumière qui balaie le nom une fois formé. */}
          <g clipPath="url(#lancement-lettres)">
            <rect className="lancement__balayage" x="40" y="70" width="60" height="70" fill="url(#lancement-reflet)" />
          </g>
          <path className="lancement__trait" d="M76 140 Q200 150 324 136" pathLength={1} />
        </svg>
      </div>
    </>
  );
}
