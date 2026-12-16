"use client";

import { useId } from "react";

/**
 * Personnage pilote dessiné à la main (style avatar de dessin animé), avec volumes et ombres.
 * Uniforme générique : aucun logo, aucune couleur ni insigne de compagnie réelle.
 * Suit l'avatar choisi dans le profil (pilote femme ou homme, teint de peau).
 */

export type Teint = "defaut" | "clair" | "clair_moyen" | "moyen" | "fonce_moyen" | "fonce";

const PEAUX: Record<Teint, { lumiere: string; peau: string; ombre: string; levre: string }> = {
  defaut: { lumiere: "#fbe0c8", peau: "#f1c39d", ombre: "#d99c74", levre: "#d9787a" },
  clair: { lumiere: "#fff0e4", peau: "#f7d9c2", ombre: "#e2b394", levre: "#e08a8a" },
  clair_moyen: { lumiere: "#f5d0ae", peau: "#e6b48a", ombre: "#c98d63", levre: "#c9706c" },
  moyen: { lumiere: "#dcaa7f", peau: "#c58b5e", ombre: "#a26a40", levre: "#a85a50" },
  fonce_moyen: { lumiere: "#b07a52", peau: "#94603c", ombre: "#74472a", levre: "#7d4036" },
  fonce: { lumiere: "#7a5136", peau: "#5e3c27", ombre: "#432a1a", levre: "#5a2e26" },
};

const CONTOUR = "#2a1b12";

export function teintValide(x: string | null | undefined): Teint {
  return x && x in PEAUX ? (x as Teint) : "defaut";
}

type Props = {
  pilote?: "femme" | "homme";
  teint?: Teint;
  /** Le bras droit fait coucou. */
  salue?: boolean;
  /** Casque radio avec micro (utilisé pour le copilote). */
  casque?: boolean;
  /** N'affiche que le buste (tête et épaules), pour les petites pastilles. */
  buste?: boolean;
  className?: string;
  titre?: string;
};

/** Ailes dorées génériques avec couronne de feuilles, sans logo. */
function Insigne({ x, y, echelle = 1, or }: { x: number; y: number; echelle?: number; or: string }) {
  const plume = (sens: 1 | -1) => (
    <g transform={`scale(${sens} 1)`}>
      <path d="M5 -1 C12 -7 24 -9 34 -5 C27 -4 21 -2 17 0 C23 0 28 1 31 3 C24 4 18 4 13 3 C17 5 20 7 21 9 C14 8 9 6 5 3 Z" fill={or} />
      <path d="M9 -2 C16 -5 23 -6 29 -5 M11 1 C17 0 22 1 27 2 M10 4 C14 4.5 17 6 19 7.5" stroke="#9a6a1c" strokeWidth=".7" fill="none" opacity=".7" />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${echelle})`}>
      {plume(1)}
      {plume(-1)}
      <circle r="6" fill={or} />
      <circle r="4" fill="#1d2550" />
      <path d="M0 -2.6 L.8 -.8 L2.6 -.6 L1.2 .6 L1.6 2.5 L0 1.5 L-1.6 2.5 L-1.2 .6 L-2.6 -.6 L-.8 -.8 Z" fill={or} />
    </g>
  );
}

export function PersonnagePilote({
  pilote = "femme",
  teint = "defaut",
  salue = false,
  casque = false,
  buste = false,
  className,
  titre,
}: Props) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const u = (nom: string) => `url(#${id}${nom})`;
  const { lumiere, peau, ombre, levre } = PEAUX[teint] ?? PEAUX.defaut;
  const femme = pilote === "femme";
  const sombre = teint === "fonce" || teint === "fonce_moyen";
  const cheveux = sombre ? ["#2e231d", "#0c0806"] : ["#5a3e2c", "#24170f"];
  const reflet = sombre ? "#5b4a40" : "#8a6448";

  return (
    <svg
      viewBox={buste ? "46 12 148 196" : "0 0 240 280"}
      className={["personnage", salue ? "personnage--salue" : "", className].filter(Boolean).join(" ")}
      role={titre ? "img" : undefined}
      aria-hidden={titre ? undefined : true}
      aria-label={titre}
    >
      <defs>
        <radialGradient id={`${id}peau`} cx="46%" cy="40%" r="62%">
          <stop offset="0" stopColor={lumiere} />
          <stop offset=".62" stopColor={peau} />
          <stop offset="1" stopColor={ombre} />
        </radialGradient>
        <linearGradient id={`${id}cou`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={ombre} />
          <stop offset=".45" stopColor={peau} />
          <stop offset="1" stopColor={peau} />
        </linearGradient>
        <linearGradient id={`${id}main`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={lumiere} />
          <stop offset="1" stopColor={ombre} />
        </linearGradient>
        <linearGradient id={`${id}veste`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2c3a78" />
          <stop offset="1" stopColor="#161e48" />
        </linearGradient>
        <linearGradient id={`${id}manche`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#141b42" />
          <stop offset=".55" stopColor="#25316a" />
          <stop offset="1" stopColor="#1a2352" />
        </linearGradient>
        <linearGradient id={`${id}chemise`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#dfe4ef" />
        </linearGradient>
        <linearGradient id={`${id}cravate`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0f1430" />
          <stop offset=".5" stopColor="#263066" />
          <stop offset="1" stopColor="#0f1430" />
        </linearGradient>
        <linearGradient id={`${id}calot`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#34438a" />
          <stop offset="1" stopColor="#18204c" />
        </linearGradient>
        <linearGradient id={`${id}visiere`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a3e55" />
          <stop offset=".35" stopColor="#14162a" />
          <stop offset="1" stopColor="#05060d" />
        </linearGradient>
        <linearGradient id={`${id}or`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbe39a" />
          <stop offset=".5" stopColor="#e0ad45" />
          <stop offset="1" stopColor="#a8741f" />
        </linearGradient>
        <linearGradient id={`${id}cheveux`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={cheveux[0]} />
          <stop offset="1" stopColor={cheveux[1]} />
        </linearGradient>
        <radialGradient id={`${id}iris`} cx="50%" cy="40%" r="60%">
          <stop offset="0" stopColor="#a8744a" />
          <stop offset=".6" stopColor="#6b4225" />
          <stop offset="1" stopColor="#2e1a0d" />
        </radialGradient>
        <radialGradient id={`${id}joue`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ff6f6f" stopOpacity=".38" />
          <stop offset="1" stopColor="#ff6f6f" stopOpacity="0" />
        </radialGradient>
        <filter id={`${id}flou`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <clipPath id={`${id}oeilG`}>
          <path d="M87 122 C92 113 108 112 114 120 C109 127.5 93 129 87 122 Z" />
        </clipPath>
        <clipPath id={`${id}oeilD`}>
          <path d="M153 122 C148 113 132 112 126 120 C131 127.5 147 129 153 122 Z" />
        </clipPath>
      </defs>

      <g className="personnage__corps">
        {/* Cheveux longs derrière la tête (pilote femme). */}
        {femme ? (
          <g transform="translate(120 198) scale(1.07) translate(-120 -186)">
            <path d="M64 96 C50 140 50 180 62 202 C68 214 82 220 92 212 C86 206 88 196 97 190 L143 190 C152 196 154 206 148 212 C158 220 172 214 178 202 C190 180 190 140 176 96 Z" fill={u("cheveux")} />
            <path d="M68 124 C62 152 62 178 72 198 C76 206 82 210 88 210 M172 124 C178 152 178 178 168 198 C164 206 158 210 152 210" stroke={reflet} strokeWidth="2.4" fill="none" opacity=".6" strokeLinecap="round" />
            <path d="M76 140 C72 162 74 182 82 196 M164 140 C168 162 166 182 158 196" stroke={reflet} strokeWidth="1.4" fill="none" opacity=".45" strokeLinecap="round" />
          </g>
        ) : null}

        {/* Bras gauche, le long du corps. */}
        {!buste ? (
          <g>
            <path d="M60 220 C44 232 38 256 40 280 L68 280 C68 262 72 246 80 232 Z" fill={u("manche")} />
            <rect x="40" y="262" width="28" height="3.6" rx="1.2" fill={u("or")} />
            <rect x="40" y="268" width="28" height="3.6" rx="1.2" fill={u("or")} />
            <rect x="40" y="274" width="28" height="3.6" rx="1.2" fill={u("or")} />
          </g>
        ) : null}

        {/* Veste. */}
        <path d="M44 280 C46 238 66 214 120 206 C174 214 194 238 196 280 Z" fill={u("veste")} />
        <path d="M62 236 C72 220 92 212 110 210" stroke="#3d4c94" strokeWidth="3" fill="none" opacity=".5" strokeLinecap="round" />
        {/* Chemise et col. */}
        <path d="M98 208 L120 254 L142 208 Z" fill={u("chemise")} />
        <path d="M100 206 L111 232 L120 214 Z" fill="#fff" stroke="#c9cfdc" strokeWidth="1" strokeLinejoin="round" />
        <path d="M140 206 L129 232 L120 214 Z" fill="#fff" stroke="#c9cfdc" strokeWidth="1" strokeLinejoin="round" />
        {/* Cravate. */}
        <path d="M114 214 L126 214 L128 222 L120 226 L112 222 Z" fill={u("cravate")} />
        <path d="M113 224 L127 224 L131 262 L120 274 L109 262 Z" fill={u("cravate")} />
        <path d="M112 234 L129 228 M111 246 L130 239 M110 258 L131 251" stroke="#e0ad45" strokeWidth="1.4" opacity=".35" />
        {/* Revers. */}
        <path d="M98 208 C92 226 98 250 120 268 L106 280 L82 280 C80 250 86 226 98 208 Z" fill="#24306c" />
        <path d="M142 208 C148 226 142 250 120 268 L134 280 L158 280 C160 250 154 226 142 208 Z" fill="#24306c" />
        <path d="M98 208 C92 226 98 250 120 268 C142 250 148 226 142 208" stroke="#0e1433" strokeWidth="1.4" fill="none" opacity=".6" />
        <path d="M92 232 L100 240 M148 232 L140 240" stroke="#0e1433" strokeWidth="1.4" opacity=".6" />
        {/* Ailes sur la poitrine, badge nominatif, boutons. */}
        <Insigne x={160} y={234} echelle={0.5} or={u("or")} />
        <rect x="150" y="246" width="22" height="6" rx="1.5" fill={u("or")} opacity=".9" />
        <circle cx="120" cy="276" r="3.2" fill={u("or")} />
        <circle cx="119" cy="275" r="1" fill="#fff6d6" />

        {/* Cou. */}
        <path d="M103 180 L137 180 L139 210 C130 218 110 218 102 210 Z" fill={u("cou")} />
        <ellipse cx="120" cy="184" rx="24" ry="6" fill={ombre} opacity=".55" filter={u("flou")} />

        <g transform="translate(120 198) scale(1.07) translate(-120 -186)">
        {/* Oreilles. */}
        <g>
          <ellipse cx="72" cy="122" rx="9.5" ry="13.5" fill={u("peau")} />
          <ellipse cx="168" cy="122" rx="9.5" ry="13.5" fill={u("peau")} />
          <path d="M74 114 C69 116 69 128 74 131" stroke={ombre} strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <path d="M166 114 C171 116 171 128 166 131" stroke={ombre} strokeWidth="2.4" fill="none" strokeLinecap="round" />
        </g>

        {/* Visage. */}
        <path d="M72 108 C72 68 96 52 120 52 C144 52 168 68 168 108 C168 146 157 170 139 181 C130 187 110 187 101 181 C83 170 72 146 72 108 Z" fill={u("peau")} />
        {/* Ombre de la visière sur le front. */}
        <path d="M74 98 C92 112 148 112 166 98 L166 110 C148 122 92 122 74 110 Z" fill={ombre} opacity=".35" filter={u("flou")} />

        {/* Cheveux visibles sous la casquette. */}
        {femme ? (
          <g fill={u("cheveux")}>
            <path d="M73 98 C86 88 108 88 126 96 C108 98 93 108 83 128 C77 120 73 110 73 98 Z" />
            <path d="M80 104 C92 96 106 95 118 97" stroke={reflet} strokeWidth="1.8" fill="none" opacity=".6" strokeLinecap="round" />
            <path d="M166 98 C160 92 150 90 140 92 C151 99 158 110 160 126 C164 118 166 109 166 98 Z" />
          </g>
        ) : (
          <g fill={u("cheveux")}>
            <path d="M73 116 C71 104 74 94 82 88 L90 88 C84 96 82 106 82 120 C78 120 75 119 73 116 Z" />
            <path d="M167 116 C169 104 166 94 158 88 L150 88 C156 96 158 106 158 120 C162 120 165 119 167 116 Z" />
          </g>
        )}

        {/* Sourcils. */}
        <g transform="translate(0 8)">
        <path d="M86 108 C92 101 104 99 114 102 C105 103 95 105 87 111 Z" fill={u("cheveux")} />
        <path d="M154 108 C148 101 136 99 126 102 C135 103 145 105 153 111 Z" fill={u("cheveux")} />

        {/* Yeux (clignent). */}
        <g className="personnage__yeux">
          <path d="M87 122 C92 113 108 112 114 120 C109 127.5 93 129 87 122 Z" fill="#fff" />
          <path d="M153 122 C148 113 132 112 126 120 C131 127.5 147 129 153 122 Z" fill="#fff" />
          <g clipPath={u("oeilG")}>
            <circle cx="101" cy="120.5" r="6.6" fill={u("iris")} />
            <circle cx="101" cy="120.5" r="3" fill="#110a05" />
            <circle cx="103.4" cy="118" r="1.9" fill="#fff" />
            <circle cx="98.6" cy="123" r=".9" fill="#fff" opacity=".8" />
            <path d="M86 116 C94 114 108 114 115 118 L115 112 L86 112 Z" fill={ombre} opacity=".35" />
          </g>
          <g clipPath={u("oeilD")}>
            <circle cx="139" cy="120.5" r="6.6" fill={u("iris")} />
            <circle cx="139" cy="120.5" r="3" fill="#110a05" />
            <circle cx="141.4" cy="118" r="1.9" fill="#fff" />
            <circle cx="136.6" cy="123" r=".9" fill="#fff" opacity=".8" />
            <path d="M154 116 C146 114 132 114 125 118 L125 112 L154 112 Z" fill={ombre} opacity=".35" />
          </g>
          {/* Paupières, plis et cils. */}
          <path d="M86 122 C91 112 109 111 115 120" stroke={CONTOUR} strokeWidth="2.8" fill="none" strokeLinecap="round" />
          <path d="M154 122 C149 112 131 111 125 120" stroke={CONTOUR} strokeWidth="2.8" fill="none" strokeLinecap="round" />
          <path d="M90 113 C96 108.5 106 108.5 112 112" stroke={ombre} strokeWidth="1.4" fill="none" strokeLinecap="round" />
          <path d="M150 113 C144 108.5 134 108.5 128 112" stroke={ombre} strokeWidth="1.4" fill="none" strokeLinecap="round" />
          <path d="M92 126.5 C98 128.5 106 128 111 125" stroke={ombre} strokeWidth="1" fill="none" opacity=".7" />
          <path d="M148 126.5 C142 128.5 134 128 129 125" stroke={ombre} strokeWidth="1" fill="none" opacity=".7" />
          {femme ? (
            <path d="M86.5 121 L82 118.5 M88 117.5 L84.5 114 M153.5 121 L158 118.5 M152 117.5 L155.5 114" stroke={CONTOUR} strokeWidth="1.8" strokeLinecap="round" />
          ) : null}
        </g>

        {/* Nez. */}
        <path d="M117 126 C115 134 113 140 115.5 144" stroke={ombre} strokeWidth="2" fill="none" strokeLinecap="round" opacity=".7" />
        <path d="M112 146 C115 149.5 125 149.5 128 146" stroke={ombre} strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <ellipse cx="121.5" cy="139" rx="2.4" ry="4" fill="#fff" opacity=".22" />

        {/* Joues. */}
        <ellipse cx="90" cy="142" rx="11" ry="7" fill={u("joue")} />
        <ellipse cx="150" cy="142" rx="11" ry="7" fill={u("joue")} />

        {/* Sourire. */}
        <path d="M103 156 C109 167 131 167 137 156 C129 158.5 111 158.5 103 156 Z" fill="#5e1b22" />
        <path d="M105.5 157 C114 159.4 126 159.4 134.5 157 L133.2 160.8 C124.5 162.6 115.5 162.6 106.8 160.8 Z" fill="#fff" />
        <path d="M112 163.6 C117 161.8 123 161.8 128 163.6 C124 165.6 116 165.6 112 163.6 Z" fill="#d86870" />
        <path d="M102 155 C108 155.8 113 156 120 156.2 C127 156 132 155.8 138 155" stroke={levre} strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <path d="M101 153 C100.5 155 101 157 102.5 158 M139 153 C139.5 155 139 157 137.5 158" stroke={ombre} strokeWidth="1.5" fill="none" strokeLinecap="round" />
        </g>

        <g transform="translate(0 -12)">
        {/* Casquette de pilote générique. */}
        <path d="M62 94 C56 70 78 48 120 44 C162 48 184 70 178 94 Z" fill={u("calot")} />
        <path d="M76 72 C88 58 104 52 122 51" stroke="#5263ad" strokeWidth="5" fill="none" opacity=".45" strokeLinecap="round" />
        <path d="M66 92 C70 78 78 70 86 66" stroke="#0e1433" strokeWidth="2" fill="none" opacity=".4" />
        <rect x="68" y="86" width="104" height="15" rx="5" fill="#10163a" />
        <path d="M70 90 L170 90 M70 96.5 L170 96.5" stroke={u("or")} strokeWidth="1.8" />
        <path d="M72 93.2 L168 93.2" stroke={u("or")} strokeWidth="2.6" strokeDasharray="3.5 2" />
        <path d="M66 99 C88 103 152 103 174 99 C172 111 152 124 120 124 C88 124 68 111 66 99 Z" fill={u("visiere")} />
        <path d="M80 107 C98 115 142 115 160 107" stroke="#fff" strokeWidth="2.2" fill="none" opacity=".22" strokeLinecap="round" />
        <path d="M68 101.5 C90 105 150 105 172 101.5" stroke={u("or")} strokeWidth="1.4" fill="none" opacity=".9" />
        <Insigne x={120} y={70} echelle={0.78} or={u("or")} />
        </g>

        {/* Casque radio du copilote. */}
        {casque ? (
          <g>
            <path d="M66 112 C60 58 180 58 174 112" stroke="#2b2f45" strokeWidth="7" fill="none" strokeLinecap="round" />
            <path d="M66 112 C60 58 180 58 174 112" stroke="#4d536e" strokeWidth="2" fill="none" strokeLinecap="round" opacity=".7" />
            <rect x="56" y="106" width="20" height="32" rx="9" fill="#2b2f45" />
            <rect x="164" y="106" width="20" height="32" rx="9" fill="#2b2f45" />
            <rect x="59" y="111" width="5" height="22" rx="2.5" fill="#4d536e" />
            <path d="M68 134 C72 156 86 162 100 160" stroke="#2b2f45" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            <rect x="96" y="155" width="12" height="9" rx="4.5" fill="#2b2f45" />
          </g>
        ) : null}
        </g>
      </g>

      {/* Bras droit : coucou ou le long du corps. */}
      {!buste ? (
        salue ? (
          <g className="personnage__bras">
            <path d="M176 218 C192 212 204 194 208 172 L232 179 C227 206 210 232 186 242 Z" fill={u("manche")} />
            <path d="M208.6 170.2 L232.6 177 L231.2 181 L207.4 174 Z M209.8 163.4 L233.8 170.2 L232.6 174.2 L208.6 167.2 Z" fill={u("or")} />
            <g transform="translate(221 154) rotate(14)">
              <rect x="-11" y="-30" width="7" height="22" rx="3.5" fill={u("main")} />
              <rect x="-3.6" y="-35" width="7" height="27" rx="3.5" fill={u("main")} />
              <rect x="3.8" y="-33" width="7" height="25" rx="3.5" fill={u("main")} />
              <rect x="11" y="-26" width="6.4" height="19" rx="3.2" fill={u("main")} />
              <path d="M-14 -10 C-15 4 -9 14 2 15 C13 15 18 6 17 -10 Z" fill={u("main")} />
              <path d="M-12 0 C-19 -4 -25 -11 -27 -16 C-29 -21 -24 -24 -20.5 -20 C-17 -15 -14 -12 -9 -10 Z" fill={u("main")} />
              <path d="M-4 -9 L-4 -2 M3.5 -9 L3.5 -2 M10.5 -8 L10.5 -2" stroke={ombre} strokeWidth="1.1" opacity=".5" strokeLinecap="round" />
            </g>
          </g>
        ) : (
          <g>
            <path d="M180 220 C196 232 202 256 200 280 L172 280 C172 262 168 246 160 232 Z" fill={u("manche")} />
            <rect x="172" y="262" width="28" height="3.6" rx="1.2" fill={u("or")} />
            <rect x="172" y="268" width="28" height="3.6" rx="1.2" fill={u("or")} />
            <rect x="172" y="274" width="28" height="3.6" rx="1.2" fill={u("or")} />
          </g>
        )
      ) : null}
    </svg>
  );
}
