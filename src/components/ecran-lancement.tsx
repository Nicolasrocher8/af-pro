/*
 * Intro au lancement de l'appli (espace connecté) : un avion stylisé traverse un ciel bleu,
 * puis ses pièces se détachent et deviennent les lettres de « MyCadet ».
 * Tout est en CSS et SVG : l'animation démarre avant même que React se charge, puis l'écran se retire seul.
 * Elle se joue une fois par ouverture (session du navigateur) ; avec « réduire les animations », le nom s'affiche simplement.
 */

const CLE = "mycadet-intro";
const SCRIPT = `(function(){try{if(sessionStorage.getItem("${CLE}"))document.documentElement.classList.add("lancement-vu");else sessionStorage.setItem("${CLE}","1");}catch(e){}})();`;

// A320 vu de dessus, nez à droite : aile en flèche, deux nacelles sous les ailes,
// winglets, rangées de hublots et empennage aux couleurs Air France. Chaque pièce
// rejoint ensuite une lettre (dx, dy depuis le centre de la pièce).
const PIECES: { cle: string; dx: number; dy: number; r: number; forme: React.ReactNode }[] = [
  {
    cle: "empennage",
    dx: -28,
    dy: 4,
    r: -35,
    forme: (
      <>
        <path d="M145 96 L128 94 L108 78 L119 77 L148 92 Z M145 104 L128 106 L108 122 L119 123 L148 108 Z" />
        <path className="lancement__marine" d="M151 94 L128 91 L116 82 L120 78 L151 91 Z M151 106 L128 109 L116 118 L120 122 L151 109 Z" />
        <path className="lancement__rouge" d="M124 80 L119 77 L111 77.5 L119 84 Z M124 120 L119 123 L111 122.5 L119 116 Z" />
      </>
    ),
  },
  {
    cle: "queue",
    dx: 9,
    dy: 4,
    r: 20,
    forme: (
      <>
        <path d="M158 93 Q134 95 112 100 Q134 105 158 107 Z" />
        <path className="lancement__marine" d="M157 94.4 Q135 96.5 121 100 Q138 100.5 157 100 Z" />
        <path className="lancement__rouge" d="M157 101 L121 100 Q136 103.5 157 105.6 Z" />
      </>
    ),
  },
  {
    cle: "ailes",
    dx: 4,
    dy: 4,
    r: 0,
    forme: (
      <>
        <path d="M225 95 L194 93 L166 42 Q163 36 160 32 L169 32 L176 39 L207 78 Z M225 105 L194 107 L166 158 Q163 164 160 168 L169 168 L176 161 L207 122 Z" />
        <path className="lancement__aile-details" d="M201 91 L171 43 M201 109 L171 157 M193 88 L180 65 M193 112 L180 135" />
        <path className="lancement__marine" d="M169 32 L176 39 L171 42 L162 34 Z M169 168 L176 161 L171 158 L162 166 Z" />
        <path className="lancement__rouge" d="M164 34 L167 33 L174 40 L171 42 Z M164 166 L167 167 L174 160 L171 158 Z" />
      </>
    ),
  },
  {
    cle: "reacteurs",
    dx: 62,
    dy: 4,
    r: 55,
    forme: (
      <>
        <path d="M184 57 Q191 56 196 61 L200 66 Q202 71 198 75 L194 78 Q188 80 183 75 L179 70 Q177 66 180 62 Z M184 143 Q191 144 196 139 L200 134 Q202 129 198 125 L194 122 Q188 120 183 125 L179 130 Q177 134 180 138 Z" />
        <path className="lancement__moteur-interieur" d="M195 61 Q199 64 199 67 Q199 70 196 73 L193 71 Q196 67 193 64 Z M195 139 Q199 136 199 133 Q199 130 196 127 L193 129 Q196 133 193 136 Z" />
        <ellipse className="lancement__moteur" cx="184" cy="66.5" rx="2.5" ry="6.4" />
        <ellipse className="lancement__moteur" cx="184" cy="133.5" rx="2.5" ry="6.4" />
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
        <path d="M125 99.1 Q139 96.1 158 95.2 L279 94.3 Q286 94.5 294 100 Q286 105.5 279 105.7 L158 104.8 Q139 103.9 125 100.9 Z" />
        <path className="lancement__fenetre-cockpit" d="M284 95.1 Q291 96.2 296 100 Q291 103.8 284 104.9 Q287 100 284 95.1 Z" />
        <path className="lancement__hublots" d="M164 98.1h1.7m5.1 0h1.7m5.1 0h1.7m5.1 0h1.7m5.1 0h1.7m5.1 0h1.7m5.1 0h1.7m5.1 0h1.7m5.1 0h1.7m5.1 0h1.7m5.1 0h1.7m5.1 0h1.7M164 101.9h1.7m5.1 0h1.7m5.1 0h1.7m5.1 0h1.7m5.1 0h1.7m5.1 0h1.7m5.1 0h1.7m5.1 0h1.7m5.1 0h1.7m5.1 0h1.7m5.1 0h1.7m5.1 0h1.7" />
        <text className="lancement__marque" x="250" y="101.25">AIRFRANCE</text>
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
