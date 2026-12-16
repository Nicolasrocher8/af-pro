/**
 * Personnage pilote dessiné à la main (style « avatar de dessin animé »).
 * Uniforme générique : aucun logo, aucune couleur ni insigne de compagnie réelle.
 * Suit l'avatar choisi dans le profil (pilote femme ou homme, teint de peau).
 */

export type Teint = "defaut" | "clair" | "clair_moyen" | "moyen" | "fonce_moyen" | "fonce";

const PEAUX: Record<Teint, { peau: string; ombre: string }> = {
  defaut: { peau: "#f4c9a3", ombre: "#e3a97f" },
  clair: { peau: "#f8dcc6", ombre: "#ebbd9c" },
  clair_moyen: { peau: "#eabb93", ombre: "#d39a6f" },
  moyen: { peau: "#c98f63", ombre: "#ad7449" },
  fonce_moyen: { peau: "#9c6541", ombre: "#7f4e2f" },
  fonce: { peau: "#62402a", ombre: "#4a2e1d" },
};

const VESTE = "#1f2a5a";
const VESTE_OMBRE = "#162047";
const OR = "#e2b545";
const CHEVEUX = "#33241b";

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

/** Ailes dorées génériques, sans logo. */
function Ailes({ x, y, echelle = 1 }: { x: number; y: number; echelle?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${echelle})`}>
      <path d="M-3 0 C-10 -5 -20 -5 -27 -1 C-20 -1 -14 1 -10 3 C-15 3 -19 4 -22 6 C-15 7 -8 6 -3 3 Z" fill={OR} />
      <path d="M3 0 C10 -5 20 -5 27 -1 C20 -1 14 1 10 3 C15 3 19 4 22 6 C15 7 8 6 3 3 Z" fill={OR} />
      <circle r="4.2" fill={OR} />
      <circle r="2" fill="#fff6d6" />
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
  const { peau, ombre } = PEAUX[teint] ?? PEAUX.defaut;
  const femme = pilote === "femme";
  return (
    <svg
      viewBox={buste ? "28 22 144 168" : "0 0 220 250"}
      className={["personnage", salue ? "personnage--salue" : "", className].filter(Boolean).join(" ")}
      role={titre ? "img" : undefined}
      aria-hidden={titre ? undefined : true}
      aria-label={titre}
    >
      <g className="personnage__corps">
        {/* Cheveux longs derrière la tête (pilote femme). */}
        {femme ? (
          <path d="M50 96 C40 140 48 178 66 190 L134 190 C152 178 160 140 150 96 Z" fill={CHEVEUX} />
        ) : null}

        {/* Bras gauche, le long du corps. */}
        {!buste ? (
          <g>
            <path d="M52 196 C38 204 32 226 34 250 L56 250 C56 232 58 216 64 206 Z" fill={VESTE_OMBRE} />
            <rect x="33" y="236" width="23" height="4" rx="1" fill={OR} />
            <rect x="33" y="242" width="23" height="4" rx="1" fill={OR} />
          </g>
        ) : null}

        {/* Veste. */}
        <path d="M40 250 C40 206 58 182 100 178 C142 182 160 206 160 250 Z" fill={VESTE} />
        {/* Chemise et revers. */}
        <path d="M82 180 L100 214 L118 180 Z" fill="#fff" />
        <path d="M82 180 L100 214 L88 222 L74 190 Z" fill={VESTE_OMBRE} />
        <path d="M118 180 L100 214 L112 222 L126 190 Z" fill={VESTE_OMBRE} />
        <path d="M86 180 L95 196 L100 186 Z M114 180 L105 196 L100 186 Z" fill="#eef1f8" />
        {/* Cravate. */}
        <path d="M96.5 188 L103.5 188 L105 194 L100 197 L95 194 Z" fill="#141a38" />
        <path d="M96 196 L104 196 L106.5 222 L100 230 L93.5 222 Z" fill="#141a38" />
        {/* Ailes sur la poitrine et boutons. */}
        <Ailes x={130} y={204} echelle={0.62} />
        <circle cx="100" cy="236" r="2.6" fill={OR} />
        <circle cx="100" cy="247" r="2.6" fill={OR} />

        {/* Cou. */}
        <path d="M88 148 L112 148 L113 180 C106 186 94 186 87 180 Z" fill={peau} />
        <path d="M88 160 C94 168 106 168 112 160 L112 170 C106 176 94 176 88 170 Z" fill={ombre} opacity=".55" />

        {/* Oreilles. */}
        <ellipse cx="55" cy="114" rx="8" ry="11" fill={peau} />
        <ellipse cx="145" cy="114" rx="8" ry="11" fill={peau} />
        <ellipse cx="56" cy="115" rx="3.5" ry="6" fill={ombre} opacity=".6" />
        <ellipse cx="144" cy="115" rx="3.5" ry="6" fill={ombre} opacity=".6" />

        {/* Tête. */}
        <path d="M56 104 C56 70 76 58 100 58 C124 58 144 70 144 104 C144 136 126 158 100 158 C74 158 56 136 56 104 Z" fill={peau} />

        {/* Cheveux visibles sous la casquette. */}
        {femme ? (
          <path d="M58 98 C64 86 78 82 90 84 C80 90 72 98 66 112 C62 110 59 106 58 98 Z M142 98 C136 86 122 82 110 84 C120 90 128 98 134 112 C138 110 141 106 142 98 Z" fill={CHEVEUX} />
        ) : (
          <path d="M57 104 C57 92 60 86 66 84 L66 108 C62 108 59 107 57 104 Z M143 104 C143 92 140 86 134 84 L134 108 C138 108 141 107 143 104 Z" fill={CHEVEUX} />
        )}

        {/* Sourcils. */}
        <path d="M72 96 C78 91 86 91 91 94" stroke={CHEVEUX} strokeWidth="4" strokeLinecap="round" fill="none" />
        <path d="M109 94 C114 91 122 91 128 96" stroke={CHEVEUX} strokeWidth="4" strokeLinecap="round" fill="none" />

        {/* Yeux (clignent). */}
        <g className="personnage__yeux">
          <ellipse cx="82" cy="110" rx="9" ry="11" fill="#fff" />
          <ellipse cx="118" cy="110" rx="9" ry="11" fill="#fff" />
          <circle cx="83" cy="111" r="6" fill="#3b2a1e" />
          <circle cx="117" cy="111" r="6" fill="#3b2a1e" />
          <circle cx="83" cy="111" r="3" fill="#120c08" />
          <circle cx="117" cy="111" r="3" fill="#120c08" />
          <circle cx="85.5" cy="108" r="2" fill="#fff" />
          <circle cx="119.5" cy="108" r="2" fill="#fff" />
          {femme ? (
            <path d="M72 103 L69 100 M75 100.5 L73 97 M89 103 L92 100.5 M111 103 L108 100.5 M125 100.5 L127 97 M128 103 L131 100" stroke="#120c08" strokeWidth="1.8" strokeLinecap="round" />
          ) : null}
        </g>

        {/* Nez, joues, sourire. */}
        <path d="M98 118 C96 126 97 129 101 129" stroke={ombre} strokeWidth="3" strokeLinecap="round" fill="none" />
        <ellipse cx="70" cy="128" rx="8" ry="5" fill="#ff7c6b" opacity=".28" />
        <ellipse cx="130" cy="128" rx="8" ry="5" fill="#ff7c6b" opacity=".28" />
        <path d="M84 134 C90 148 110 148 116 134 C106 137 94 137 84 134 Z" fill="#7a2a2a" />
        <path d="M86 135 C95 137.5 105 137.5 114 135 L113 138.5 C104 140 96 140 87 138.5 Z" fill="#fff" />
        <path d="M92 143.5 C97 141 103 141 108 143.5 C104 146 96 146 92 143.5 Z" fill="#e66b6b" />
        {femme ? <path d="M84 134 C90 148 110 148 116 134" stroke="#c4525a" strokeWidth="1.6" fill="none" /> : null}

        {/* Casquette de pilote générique. */}
        <path d="M52 86 C50 60 74 42 100 42 C126 42 150 60 148 86 Z" fill={VESTE} />
        <path d="M60 70 C72 56 88 50 100 50" stroke="#2d3b78" strokeWidth="5" strokeLinecap="round" fill="none" opacity=".7" />
        <rect x="54" y="80" width="92" height="12" rx="4" fill="#141a38" />
        <path d="M56 89 L144 89" stroke={OR} strokeWidth="2.2" />
        <path d="M58 92 C78 106 122 106 142 92 C140 100 124 108 100 108 C76 108 60 100 58 92 Z" fill="#0f1120" />
        <path d="M70 98 C86 104 114 104 130 98" stroke="#3a3f5e" strokeWidth="2" strokeLinecap="round" fill="none" />
        <Ailes x={100} y={68} echelle={0.85} />

        {/* Casque radio du copilote. */}
        {casque ? (
          <g>
            <path d="M50 108 C48 74 70 54 100 54 C130 54 152 74 150 108" stroke="#2b2f45" strokeWidth="6" fill="none" />
            <rect x="42" y="100" width="16" height="28" rx="7" fill="#2b2f45" />
            <rect x="142" y="100" width="16" height="28" rx="7" fill="#2b2f45" />
            <path d="M52 124 C56 142 70 150 84 148" stroke="#2b2f45" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            <rect x="80" y="143" width="11" height="8" rx="4" fill="#2b2f45" />
          </g>
        ) : null}
      </g>

      {/* Bras droit : coucou ou le long du corps. */}
      {!buste ? (
        salue ? (
          <g className="personnage__bras">
            <path d="M146 198 C160 192 172 176 176 156 L196 162 C192 186 176 206 156 214 Z" fill={VESTE} />
            <path d="M176 156 L196 162 L195 167 L175 161 Z M178 149 L198 155 L197 160 L177 154 Z" fill={OR} />
            <g transform="translate(187 138)">
              <ellipse rx="13" ry="14" fill={peau} />
              <path d="M-10 -8 L-12 -22 M-4 -11 L-4 -26 M3 -11 L5 -25 M9 -8 L13 -19" stroke={peau} strokeWidth="6.5" strokeLinecap="round" />
              <path d="M10 4 L19 -2" stroke={peau} strokeWidth="6.5" strokeLinecap="round" />
            </g>
          </g>
        ) : (
          <g>
            <path d="M148 196 C162 204 168 226 166 250 L144 250 C144 232 142 216 136 206 Z" fill={VESTE_OMBRE} />
            <rect x="144" y="236" width="23" height="4" rx="1" fill={OR} />
            <rect x="144" y="242" width="23" height="4" rx="1" fill={OR} />
          </g>
        )
      ) : null}
    </svg>
  );
}
