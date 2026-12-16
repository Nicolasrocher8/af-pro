"use client";

import { useId } from "react";
import type { Teint } from "@/lib/avatar/teint";

/**
 * Personnage pilote façon avatar de dessin animé : grosse tête, grands yeux, sourire,
 * contour fin et ombres douces, corps entier.
 * Uniforme générique : aucun logo, aucune couleur ni insigne de compagnie réelle.
 * Suit l'avatar choisi dans le profil (pilote femme ou homme, teint de peau).
 */

export type { Teint };

const PEAUX: Record<Teint, { lumiere: string; peau: string; ombre: string; levre: string }> = {
  defaut: { lumiere: "#fbe0c8", peau: "#efbf98", ombre: "#cf9068", levre: "#c4475a" },
  clair: { lumiere: "#fff1e6", peau: "#f6d6bd", ombre: "#dcaa8a", levre: "#d0586a" },
  clair_moyen: { lumiere: "#f4cfaa", peau: "#e0aa7e", ombre: "#bd8057", levre: "#b8424f" },
  moyen: { lumiere: "#deaa7c", peau: "#c08456", ombre: "#9a6038", levre: "#9e3445" },
  fonce_moyen: { lumiere: "#b88358", peau: "#93603c", ombre: "#6f4427", levre: "#7e2a37" },
  fonce: { lumiere: "#8a5c3c", peau: "#62402a", ombre: "#43291a", levre: "#6a2230" },
};

const TRAIT = "#2b1a12";
const OR = "#e9b54a";

export type Pose = "coucou" | "pointe" | "bravo" | "repos";

export const TENUES = ["uniforme", "ete", "combinaison", "decontracte"] as const;
export type Tenue = (typeof TENUES)[number];
export const NOMS_TENUES: Record<Tenue, string> = {
  uniforme: "Uniforme",
  ete: "Tenue d’été",
  combinaison: "Combinaison de vol",
  decontracte: "Décontractée",
};

/** Couleurs du bas (pantalon) selon la tenue : clair, moyen, sombre. */
const BAS: Record<Tenue, [string, string, string]> = {
  uniforme: ["#2e3b7a", "#212b62", "#141a42"],
  ete: ["#2e3b7a", "#212b62", "#141a42"],
  combinaison: ["#7385a0", "#5a6a84", "#3d495d"],
  decontracte: ["#c3c8cf", "#9fa6b0", "#7a818c"],
};

type Props = {
  pilote?: "femme" | "homme";
  teint?: Teint;
  /** Le bras droit fait coucou (ancien réglage, équivaut à pose="coucou"). */
  salue?: boolean;
  /** coucou : salue de la main ; pointe : montre la bulle du doigt ; bravo : pouce levé et clin d'œil ; repos : bras le long du corps. */
  pose?: Pose;
  /** Casque radio avec micro (utilisé pour le copilote). */
  casque?: boolean;
  /** Tenue portée (uniforme par défaut). */
  tenue?: Tenue;
  /** N'affiche que le buste (tête et épaules), pour les petites pastilles. */
  buste?: boolean;
  className?: string;
  titre?: string;
};

/** Ailes dorées génériques, sans logo. */
function Insigne({ x, y, echelle = 1 }: { x: number; y: number; echelle?: number }) {
  const plume = (sens: 1 | -1) => (
    <g transform={`scale(${sens} 1)`}>
      <path d="M5 -1 C12 -7 24 -9 34 -5 C27 -4 21 -2 17 0 C23 0 28 1 31 3 C24 4 18 4 13 3 C17 5 20 7 21 9 C14 8 9 6 5 3 Z" fill={OR} stroke="#8a5d14" strokeWidth=".8" strokeLinejoin="round" />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${echelle})`}>
      {plume(1)}
      {plume(-1)}
      <circle r="6" fill={OR} stroke="#8a5d14" strokeWidth=".8" />
      <circle r="3.6" fill="#1d2550" />
    </g>
  );
}

/** Tube avec contour : un trait épais sombre, puis le même trait un peu plus fin par-dessus. */
function Tube({ d, largeur, couleur }: { d: string; largeur: number; couleur: string }) {
  return (
    <>
      <path d={d} fill="none" stroke={TRAIT} strokeWidth={largeur + 4} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={couleur} strokeWidth={largeur} strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

const DOIGTS = ["M248 230 L245 205", "M256 228 L256 200", "M263 229 L266 204", "M269 234 L275 214", "M245 248 L232 232"];

export function PersonnagePilote({
  pilote = "femme",
  teint = "defaut",
  salue = false,
  pose: poseDemandee,
  tenue = "uniforme",
  casque = false,
  buste = false,
  className,
  titre,
}: Props) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const u = (nom: string) => `url(#${id}${nom})`;
  const { lumiere, peau, ombre, levre } = PEAUX[teint] ?? PEAUX.defaut;
  const femme = pilote === "femme";
  const sombre = teint === "fonce" || teint === "fonce_moyen" || teint === "moyen";
  const cheveux = sombre ? "#1d130e" : "#3b2519";
  const mecheClaire = sombre ? "#4a382e" : "#7a5238";

  // Visage : un peu plus anguleux pour l'homme.
  const visage = femme
    ? "M150 50 C107 50 83 84 84 128 C85 162 98 190 117 209 C129 221 140 228 150 228 C160 228 171 221 183 209 C202 190 215 162 216 128 C217 84 193 50 150 50 Z"
    : "M150 50 C106 50 82 84 83 128 C84 166 96 196 116 214 C128 224 140 229 150 229 C160 229 172 224 184 214 C204 196 216 166 217 128 C218 84 194 50 150 50 Z";

  // Œil gauche (à l'écran), l'autre est son reflet.
  const oeil = (
    <g>
      <path d="M101 148 C107 135 133 131 143 145 C135 155 109 158 101 148 Z" fill="#fff" />
      <g clipPath={u("oeil")}>
        <circle cx="123" cy="145" r="11" fill={u("iris")} />
        <circle cx="123" cy="145" r="5.2" fill="#140a06" />
        <circle cx="127.5" cy="140.5" r="3.2" fill="#fff" />
        <circle cx="119" cy="149.5" r="1.4" fill="#fff" opacity=".85" />
        <path d="M100 140 C110 134 134 132 146 142 L146 136 L100 134 Z" fill={ombre} opacity=".35" />
      </g>
      <path d="M103 136 C112 127 132 127 142 135" fill="none" stroke={ombre} strokeWidth="1.6" strokeLinecap="round" opacity=".8" />
      <path d="M105 152 C113 157 131 156 139 149" fill="none" stroke={TRAIT} strokeWidth="1.1" strokeLinecap="round" opacity=".45" />
      <path
        d={femme ? "M92 140 C95 143 98 146 100 148 C105 134 133 129 144 145 C134 133 110 132 101 143 C98 141 95 140 92 140 Z" : "M100 148 C105 135 133 130 144 145 C134 134 110 133 100 148 Z"}
        fill={TRAIT}
        stroke={TRAIT}
        strokeWidth={femme ? 2.6 : 2}
        strokeLinejoin="round"
      />
    </g>
  );

  const sourcil = femme
    ? "M100 125 C109 112 129 109 143 117 C141 119 139 119 137 118 C126 114 112 116 103 127 Z"
    : "M98 124 C108 111 130 108 144 115 C143 120 140 121 137 120 C126 116 112 118 102 129 Z";

  const pose: Pose = poseDemandee ?? (salue ? "coucou" : "repos");
  const coucou = pose === "coucou";
  const pointe = pose === "pointe";
  const bravo = pose === "bravo";

  // Bras droit : coucou, pouce levé ou le long du corps. Bras gauche : montre la bulle ou le long du corps.
  const brasDroit = coucou ? "M206 280 L243 324 L254 264" : bravo ? "M204 280 L240 326 L246 284" : "M202 280 C216 304 222 340 222 388";
  const brasGauche = pointe ? "M96 280 L68 326 L50 292" : "M98 280 C84 304 78 340 78 388";

  const galons = tenue === "uniforme";
  const casquette = tenue !== "decontracte";
  const manche = tenue === "ete" ? peau : tenue === "combinaison" ? "#5a6a84" : tenue === "decontracte" ? "#1d1d24" : "#26326e";
  const refletManche = tenue === "combinaison" ? "#8a9bb4" : tenue === "decontracte" ? "#5a5a66" : "#3e4e98";
  const pli = tenue === "combinaison" ? "#2f3a4b" : tenue === "decontracte" ? "#5d636d" : "#0f1435";
  // Manches courtes de la tenue d'été : le haut de chaque bras.
  const mancheCourteGauche = pointe ? "M96 280 L82 303" : "M98 280 C91 293 87 305 86 316";
  const mancheCourteDroite = coucou ? "M206 280 L225 303" : bravo ? "M204 280 L222 303" : "M202 280 C209 293 213 305 214 316";

  const manchettes = (x: number, y: number, angle: number) => !galons ? null : (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      {[0, 6, 12].map((dy) => (
        <path key={dy} d={`M-12.5 ${dy} L12.5 ${dy}`} stroke={OR} strokeWidth="2.6" strokeLinecap="round" />
      ))}
    </g>
  );

  return (
    <svg
      viewBox={buste ? "52 14 196 270" : "14 8 278 548"}
      className={["personnage", `personnage--${pose}`, className].filter(Boolean).join(" ")}
      role={titre ? "img" : undefined}
      aria-hidden={titre ? undefined : true}
      aria-label={titre}
    >
      <defs>
        <radialGradient id={`${id}peau`} cx="40%" cy="36%" r="70%">
          <stop offset="0" stopColor={lumiere} />
          <stop offset=".55" stopColor={peau} />
          <stop offset="1" stopColor={ombre} />
        </radialGradient>
        <linearGradient id={`${id}main`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={lumiere} />
          <stop offset="1" stopColor={peau} />
        </linearGradient>
        <radialGradient id={`${id}iris`} cx="50%" cy="35%" r="60%">
          <stop offset="0" stopColor="#a8703f" />
          <stop offset=".6" stopColor="#5c3418" />
          <stop offset="1" stopColor="#24130a" />
        </radialGradient>
        <linearGradient id={`${id}veste`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#36458a" />
          <stop offset=".5" stopColor="#26326e" />
          <stop offset="1" stopColor="#161d48" />
        </linearGradient>
        <linearGradient id={`${id}pantalon`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={BAS[tenue][0]} />
          <stop offset=".5" stopColor={BAS[tenue][1]} />
          <stop offset="1" stopColor={BAS[tenue][2]} />
        </linearGradient>
        <linearGradient id={`${id}chemise`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".6" stopColor="#f1f3f8" />
          <stop offset="1" stopColor="#d5dbe7" />
        </linearGradient>
        <linearGradient id={`${id}combi`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7d8fa9" />
          <stop offset=".5" stopColor="#5a6a84" />
          <stop offset="1" stopColor="#3d495d" />
        </linearGradient>
        <linearGradient id={`${id}cuir`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3a3a44" />
          <stop offset=".45" stopColor="#1d1d24" />
          <stop offset="1" stopColor="#0c0c10" />
        </linearGradient>
        <linearGradient id={`${id}calot`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a4994" />
          <stop offset="1" stopColor="#1a2250" />
        </linearGradient>
        <linearGradient id={`${id}levre`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={levre} />
          <stop offset="1" stopColor={femme ? "#7d1c2c" : ombre} />
        </linearGradient>
        <linearGradient id={`${id}cheveux`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={mecheClaire} />
          <stop offset=".45" stopColor={cheveux} />
          <stop offset="1" stopColor={cheveux} />
        </linearGradient>
        <clipPath id={`${id}visage`}>
          <path d={visage} />
        </clipPath>
        <clipPath id={`${id}oeil`}>
          <path d="M101 148 C107 135 133 131 143 145 C135 155 109 158 101 148 Z" />
        </clipPath>
      </defs>

      <g className="personnage__corps" strokeLinejoin="round">
        {/* Cheveux, derrière la tête. */}
        {femme ? (
          <path d="M92 82 C72 128 68 220 76 306 C92 318 114 312 124 296 C118 262 114 232 118 206 L182 206 C186 232 182 262 176 296 C186 312 208 318 224 306 C232 220 228 128 208 82 Z" fill={u("cheveux")} stroke={TRAIT} strokeWidth="2.4" />
        ) : (
          <path d="M86 92 C80 122 82 150 90 164 L210 164 C218 150 220 122 214 92 Z" fill={cheveux} stroke={TRAIT} strokeWidth="2.4" />
        )}

        {/* Pantalon et chaussures. */}
        {!buste ? (
          <g>
            {tenue === "decontracte" ? (
              <>
                <path d="M100 398 L89 518 C110 527 130 527 144 520 L148 424 L152 424 L156 520 C170 527 190 527 211 518 L200 398 Z" fill={u("pantalon")} stroke={TRAIT} strokeWidth="2.4" />
                <path d="M118 428 L114 514 M182 428 L186 514" stroke="#eef1f5" strokeWidth="1.4" opacity=".6" fill="none" strokeDasharray="3 3" />
                <path d="M97 452 C108 460 122 460 134 452 M94 480 C106 487 124 487 138 478 M166 452 C178 460 192 460 203 452 M162 480 C176 487 194 487 206 480" stroke={pli} strokeWidth="1.5" opacity=".55" fill="none" strokeLinecap="round" />
                <path d="M88 512 C84 528 88 546 108 547 L142 547 C152 547 153 538 146 523 C130 528 108 528 88 512 Z" fill="#f8f8f6" stroke={TRAIT} strokeWidth="2.4" />
                <path d="M212 512 C216 528 212 546 192 547 L158 547 C148 547 147 538 154 523 C170 528 192 528 212 512 Z" fill="#f8f8f6" stroke={TRAIT} strokeWidth="2.4" />
                <path d="M88 538 C100 544 130 545 149 541 M212 538 C200 544 170 545 151 541" stroke="#b9b6ae" strokeWidth="3" strokeLinecap="round" fill="none" />
              </>
            ) : (
              <>
                <path d="M100 398 L95 520 C112 527 128 527 142 521 L148 424 L152 424 L158 521 C172 527 188 527 205 520 L200 398 Z" fill={u("pantalon")} stroke={TRAIT} strokeWidth="2.4" />
                {tenue === "combinaison" ? (
                  <path d="M104 440 L128 440 L128 468 L104 468 Z M172 440 L196 440 L196 468 L172 468 Z" fill="none" stroke={pli} strokeWidth="1.6" opacity=".8" />
                ) : (
                  <path d="M120 430 L119 516 M181 430 L182 516" stroke={pli} strokeWidth="1.4" opacity=".55" fill="none" />
                )}
                <path d="M104 482 C112 487 124 487 134 481 M168 484 C178 488 188 487 197 482" stroke={pli} strokeWidth="1.3" opacity=".45" fill="none" strokeLinecap="round" />
                {tenue === "combinaison" ? (
                  <>
                    <path d="M95 494 L95 518 C88 532 91 546 109 547 L140 547 C150 547 152 539 145 526 L144 494 Z" fill="#1b1714" stroke={TRAIT} strokeWidth="2.4" />
                    <path d="M205 494 L205 518 C212 532 209 546 191 547 L160 547 C150 547 148 539 155 526 L156 494 Z" fill="#1b1714" stroke={TRAIT} strokeWidth="2.4" />
                    <path d="M98 504 L141 504 M202 504 L159 504" stroke="#4a4038" strokeWidth="2" strokeLinecap="round" />
                  </>
                ) : (
                  <>
                    <path d="M92 516 C88 532 91 546 109 547 L140 547 C150 547 152 539 145 526 C130 530 110 530 92 516 Z" fill="#17171c" stroke={TRAIT} strokeWidth="2.4" />
                    <path d="M208 516 C212 532 209 546 191 547 L160 547 C150 547 148 539 155 526 C170 530 190 530 208 516 Z" fill="#17171c" stroke={TRAIT} strokeWidth="2.4" />
                  </>
                )}
                <path d="M100 534 C108 538 120 539 130 537 M200 534 C192 538 180 539 170 537" stroke="#6b6b78" strokeWidth="2" strokeLinecap="round" fill="none" />
              </>
            )}
          </g>
        ) : null}

        {/* Cou. */}
        <path d="M132 206 L132 262 C140 270 160 270 168 262 L168 206 Z" fill={peau} stroke={TRAIT} strokeWidth="2.4" />
        <path d="M132 220 C140 238 160 238 168 220 L168 240 C160 252 140 252 132 240 Z" fill={ombre} opacity=".55" />

        {/* Haut du corps, selon la tenue. */}
        {tenue === "ete" ? (
          <>
            <path d="M94 270 C112 259 130 254 150 254 C170 254 188 259 206 270 C219 277 222 294 220 312 L212 410 C184 418 116 418 88 410 L80 312 C78 294 81 277 94 270 Z" fill={u("chemise")} stroke={TRAIT} strokeWidth="2.4" />
            <path d="M100 296 L130 296 L130 324 L115 329 L100 324 Z M170 296 L200 296 L200 324 L185 329 L170 324 Z" fill="none" stroke="#9aa3b8" strokeWidth="1.6" />
            <path d="M104 300 C108 320 108 344 104 364 M196 300 C192 320 192 344 196 364 M110 380 C120 386 134 388 142 386 M158 386 C166 388 180 386 190 380" stroke="#9aa3b8" strokeWidth="1.4" opacity=".7" fill="none" strokeLinecap="round" />
            <path d="M144 262 L156 262 L158 274 L150 280 L142 274 Z" fill="#1b2250" stroke={TRAIT} strokeWidth="1.8" />
            <path d="M143 279 L157 279 L163 380 L150 394 L137 380 Z" fill="#1f2858" stroke={TRAIT} strokeWidth="1.8" />
            <path d="M144 300 L156 296 M143 314 L158 309" stroke={OR} strokeWidth="2.2" strokeLinecap="round" />
            <path d="M150 262 L127 250 L131 276 Z M150 262 L173 250 L169 276 Z" fill="#ffffff" stroke={TRAIT} strokeWidth="2" />
            <Insigne x={185} y={287} echelle={0.44} />
            {[1, -1].map((c) => (
              <g key={c} transform={c === 1 ? undefined : "translate(300 0) scale(-1 1)"}>
                <path d="M93 270 L124 258 L127 268 L97 281 Z" fill="#1b2250" stroke={TRAIT} strokeWidth="1.8" />
                {[0.16, 0.29, 0.42].map((k) => {
                  const x = 95 + 31 * k, y = 275.5 - 11 * k;
                  return <path key={k} d={`M${x - 1.6} ${y - 4.6} L${x + 1.6} ${y + 4.6}`} stroke={OR} strokeWidth="2" strokeLinecap="round" />;
                })}
              </g>
            ))}
            <path d="M88 398 C120 406 180 406 212 398 L212 411 C180 419 120 419 88 411 Z" fill="#141418" stroke={TRAIT} strokeWidth="2" />
            <rect x="143" y="401" width="14" height="11" rx="2" fill={OR} stroke="#8a5d14" strokeWidth="1" />
          </>
        ) : tenue === "combinaison" ? (
          <>
            <path d="M94 270 C112 259 130 254 150 254 C170 254 188 259 206 270 C219 277 222 294 220 312 L212 410 C184 418 116 418 88 410 L80 312 C78 294 81 277 94 270 Z" fill={u("combi")} stroke={TRAIT} strokeWidth="2.4" />
            <path d="M136 255 L150 284 L164 255 Z" fill={peau} stroke={TRAIT} strokeWidth="1.8" />
            <path d="M150 262 L124 250 L118 278 L141 272 Z M150 262 L176 250 L182 278 L159 272 Z" fill="#4a5870" stroke={TRAIT} strokeWidth="2" />
            <path d="M150 284 L150 410" stroke="#cfd4dc" strokeWidth="2.6" />
            <rect x="146.5" y="290" width="7" height="12" rx="2" fill="#dfe3ea" stroke={TRAIT} strokeWidth="1.2" />
            <path d="M98 300 L132 300 L132 334 L98 334 Z" fill="#4e5d76" stroke={TRAIT} strokeWidth="1.6" />
            <path d="M102 306 L128 306" stroke="#cfd4dc" strokeWidth="2" strokeLinecap="round" />
            <rect x="168" y="298" width="34" height="18" rx="3" fill="#232c48" stroke={TRAIT} strokeWidth="1.6" />
            <Insigne x={185} y={307} echelle={0.38} />
            <path d="M104 344 C108 360 108 376 104 388 M196 344 C192 360 192 376 196 388" stroke={pli} strokeWidth="1.4" opacity=".6" fill="none" strokeLinecap="round" />
            <path d="M86 392 C120 400 180 400 214 392 L213 405 C180 413 120 413 87 405 Z" fill="#3d495d" stroke={TRAIT} strokeWidth="2" />
            <rect x="142" y="394" width="16" height="12" rx="2" fill="#c7ccd4" stroke={TRAIT} strokeWidth="1.2" />
          </>
        ) : tenue === "decontracte" ? (
          <>
            <path d="M94 270 C112 259 130 254 150 254 C170 254 188 259 206 270 C219 277 222 294 220 312 L212 410 C184 418 116 418 88 410 L80 312 C78 294 81 277 94 270 Z" fill="#fbfbfa" stroke={TRAIT} strokeWidth="2.4" />
            <path d="M132 255 C140 266 160 266 168 255" fill="none" stroke={TRAIT} strokeWidth="2" strokeLinecap="round" />
            <path d="M140 300 C146 320 146 350 142 372 M160 300 C155 320 156 350 159 372" stroke="#d2d2d6" strokeWidth="1.6" fill="none" strokeLinecap="round" />
            <path d="M94 270 C108 261 122 256 130 255 L138 292 L133 412 C116 414 100 413 88 410 L80 312 C78 294 81 277 94 270 Z" fill={u("cuir")} stroke={TRAIT} strokeWidth="2.4" />
            <path d="M206 270 C192 261 178 256 170 255 L162 292 L167 412 C184 414 200 413 212 410 L220 312 C222 294 219 277 206 270 Z" fill={u("cuir")} stroke={TRAIT} strokeWidth="2.4" />
            <path d="M130 255 L110 262 L117 304 L138 292 Z M170 255 L190 262 L183 304 L162 292 Z" fill="#26262e" stroke={TRAIT} strokeWidth="2" />
            <path d="M136 296 L132 404" stroke="#b9bec7" strokeWidth="2" strokeDasharray="2.5 2" />
            <path d="M100 330 L124 322 M176 322 L200 330" stroke="#b9bec7" strokeWidth="2" strokeLinecap="round" />
            <path d="M92 290 C88 320 88 350 90 380 M114 266 C108 272 104 280 102 288" stroke="#5f5f6b" strokeWidth="2.2" opacity=".7" fill="none" strokeLinecap="round" />
            <path d="M88 396 L133 398 M212 396 L167 398" stroke="#3c3c46" strokeWidth="2" />
          </>
        ) : (
          <>
          <path d="M128 252 L150 312 L172 252 Z" fill="#f6f7fb" stroke={TRAIT} strokeWidth="2.2" />
          <path d="M144 268 L156 268 L158 280 L150 286 L142 280 Z" fill="#1b2250" stroke={TRAIT} strokeWidth="1.8" />
          <path d="M143 285 L157 285 L162 330 L150 342 L138 330 Z" fill="#1f2858" stroke={TRAIT} strokeWidth="1.8" />
          <path d="M144 298 L156 294 M143 310 L158 305" stroke={OR} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M150 262 L127 250 L131 276 Z M150 262 L173 250 L169 276 Z" fill="#ffffff" stroke={TRAIT} strokeWidth="2" />
          <path
            d="M94 270 C110 260 124 255 130 254 L150 318 L170 254 C176 255 190 260 206 270 C219 277 222 294 220 312 L212 410 C184 418 116 418 88 410 L80 312 C78 294 81 277 94 270 Z"
            fill={u("veste")}
            stroke={TRAIT}
            strokeWidth="2.4"
          />
          <path d="M130 254 L150 318 L139 332 L120 300 L127 280 Z M170 254 L150 318 L161 332 L180 300 L173 280 Z" fill="#1a2254" stroke={TRAIT} strokeWidth="2" />
          <path d="M150 320 L150 412" stroke="#0f1435" strokeWidth="1.6" opacity=".7" />
          <circle cx="157" cy="346" r="4" fill={OR} stroke="#8a5d14" strokeWidth="1" />
          <circle cx="157" cy="378" r="4" fill={OR} stroke="#8a5d14" strokeWidth="1" />
          <path d="M100 386 L128 384 M172 384 L200 386" stroke="#0f1435" strokeWidth="2" strokeLinecap="round" opacity=".7" />
          <path d="M104 300 C108 320 108 344 104 364 M196 300 C192 320 192 344 196 364" stroke="#0f1435" strokeWidth="1.4" opacity=".45" fill="none" strokeLinecap="round" />
          <path d="M96 276 C104 272 112 268 120 266" stroke="#6474c4" strokeWidth="2" opacity=".55" fill="none" strokeLinecap="round" />
          <Insigne x={186} y={300} echelle={0.48} />
          <rect x="176" y="310" width="20" height="5" rx="1.5" fill={OR} stroke="#8a5d14" strokeWidth=".8" />
          </>
        )}

        {/* Bras gauche : le long du corps, ou il montre la bulle. */}
        <g className={pointe ? "personnage__pointe" : undefined}>
          <Tube d={brasGauche} largeur={27} couleur={manche} />
          {tenue === "ete" ? <Tube d={mancheCourteGauche} largeur={31} couleur="#f4f6fb" /> : null}
          {pointe ? (
            <>
              {manchettes(53, 297, -31)}
              <path d="M40 274 L27 253 M49 276 L51 271" stroke={TRAIT} strokeWidth="11" strokeLinecap="round" />
              <ellipse cx="45" cy="281" rx="15" ry="13" transform="rotate(-31 45 281)" fill={TRAIT} />
              <ellipse cx="45" cy="281" rx="13" ry="11" transform="rotate(-31 45 281)" fill={u("main")} />
              <path d="M40 274 L27 253 M49 276 L51 271" stroke={lumiere} strokeWidth="7.4" strokeLinecap="round" />
              <path d="M38 286 C42 290 48 290 52 286 M40 281 C44 284 49 284 53 281" stroke={ombre} strokeWidth="1.4" fill="none" strokeLinecap="round" />
            </>
          ) : (
            <>
              {tenue !== "ete" ? <path d="M86 300 C80 320 76 346 76 372" stroke={refletManche} strokeWidth="4" strokeLinecap="round" opacity=".5" fill="none" /> : null}
              {manchettes(78, 368, 0)}
              <ellipse cx="79" cy="404" rx="12.5" ry="14" fill={u("main")} stroke={TRAIT} strokeWidth="2.2" />
              <path d="M88 396 C93 400 93 408 88 412" fill="none" stroke={TRAIT} strokeWidth="1.6" strokeLinecap="round" />
            </>
          )}
        </g>

        {/* Bras droit. */}
        <g className={coucou ? "personnage__bras" : bravo ? "personnage__pouce" : undefined}>
          <Tube d={brasDroit} largeur={27} couleur={manche} />
          {tenue === "ete" ? <Tube d={mancheCourteDroite} largeur={31} couleur="#f4f6fb" /> : null}
          {bravo ? (
            <>
              {manchettes(245, 287, 7)}
              <path d="M238 258 L236 236" stroke={TRAIT} strokeWidth="12" strokeLinecap="round" />
              <rect x="232" y="252" width="31" height="27" rx="10" fill={u("main")} stroke={TRAIT} strokeWidth="2.2" />
              <path d="M238 258 L236 236" stroke={lumiere} strokeWidth="8" strokeLinecap="round" />
              <path d="M248 259 L262 259 M248 266 L262 266 M248 273 L261 273" stroke={TRAIT} strokeWidth="1.5" strokeLinecap="round" opacity=".7" />
            </>
          ) : coucou ? (
            <>
              {manchettes(251, 270, 11)}
              {DOIGTS.map((d) => (
                <path key={d} d={d} stroke={TRAIT} strokeWidth="11" strokeLinecap="round" />
              ))}
              <ellipse cx="257" cy="240" rx="15" ry="16" fill={TRAIT} />
              <ellipse cx="257" cy="240" rx="13" ry="14" fill={u("main")} />
              {DOIGTS.map((d) => (
                <path key={`p${d}`} d={d} stroke={lumiere} strokeWidth="7.4" strokeLinecap="round" />
              ))}
              <path d="M250 244 C255 249 262 249 266 244" stroke={ombre} strokeWidth="1.4" fill="none" strokeLinecap="round" />
            </>
          ) : (
            <>
              {manchettes(222, 368, 0)}
              <ellipse cx="221" cy="404" rx="12.5" ry="14" fill={u("main")} stroke={TRAIT} strokeWidth="2.2" />
              <path d="M212 396 C207 400 207 408 212 412" fill="none" stroke={TRAIT} strokeWidth="1.6" strokeLinecap="round" />
            </>
          )}
        </g>

        {/* Mèches qui tombent sur les épaules. */}
        {femme ? (
          <g fill={u("cheveux")} stroke={TRAIT} strokeWidth="2.2">
            <path d="M96 196 C92 236 94 276 106 314 C116 310 122 290 120 266 C118 240 116 220 120 204 Z" />
            <path d="M204 196 C208 236 206 276 194 314 C184 310 178 290 180 266 C182 240 184 220 180 204 Z" />
            <path d="M104 222 C104 250 106 276 110 298 M196 222 C196 250 194 276 190 298" stroke={mecheClaire} strokeWidth="1.6" fill="none" strokeLinecap="round" opacity=".8" />
          </g>
        ) : null}

        {/* Tête. */}
        <g>
          <ellipse cx="85" cy="142" rx="10" ry="16" fill={peau} stroke={TRAIT} strokeWidth="2.2" />
          <ellipse cx="215" cy="142" rx="10" ry="16" fill={peau} stroke={TRAIT} strokeWidth="2.2" />
          <path d="M88 134 C82 140 84 150 90 152 M212 134 C218 140 216 150 210 152" stroke={ombre} strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d={visage} fill={u("peau")} stroke={TRAIT} strokeWidth="2.4" />
          <g clipPath={u("visage")}>
            <ellipse cx="222" cy="150" rx="34" ry="96" fill={ombre} opacity=".32" />
            <ellipse cx="128" cy="96" rx="30" ry="13" fill="#fff" opacity=".22" />
            <ellipse cx="106" cy="178" rx="15" ry="8.5" fill="#ff6f6f" opacity={sombre ? 0.09 : 0.22} />
            <ellipse cx="194" cy="178" rx="15" ry="8.5" fill="#ff6f6f" opacity={sombre ? 0.09 : 0.22} />
          </g>

          {/* Mèches et pattes sous la casquette. */}
          {femme ? (
            <path d="M88 86 C84 110 86 132 92 146 C96 124 104 106 118 96 C108 94 98 90 88 86 Z M212 86 C216 110 214 132 208 146 C204 124 196 106 182 96 C192 94 202 90 212 86 Z" fill={u("cheveux")} stroke={TRAIT} strokeWidth="2" />
          ) : (
            <path d="M87 88 C84 108 86 126 91 140 L97 136 C97 116 103 102 114 94 Z M213 88 C216 108 214 126 209 140 L203 136 C203 116 197 102 186 94 Z" fill={cheveux} stroke={TRAIT} strokeWidth="2" />
          )}

          {/* Sourcils. */}
          <path d={sourcil} fill={cheveux} stroke={TRAIT} strokeWidth="1" />
          <path d={sourcil} fill={cheveux} stroke={TRAIT} strokeWidth="1" transform="translate(300 0) scale(-1 1)" />

          {/* Yeux. */}
          <g className="personnage__yeux">
            {oeil}
            <g transform="translate(300 0) scale(-1 1)">
              {bravo ? (
                <>
                  <path d="M101 147 C110 137 134 137 143 147" fill="none" stroke={TRAIT} strokeWidth="3.4" strokeLinecap="round" />
                  <path d="M101 147 L95 143 M106 141 L101 136" stroke={TRAIT} strokeWidth="2" strokeLinecap="round" />
                </>
              ) : (
                oeil
              )}
            </g>
          </g>

          {/* Nez. */}
          <path d="M157 150 C160 162 162 170 159 177" stroke={ombre} strokeWidth="2" fill="none" strokeLinecap="round" opacity=".7" />
          <path d="M141 177 C144 184 156 184 159 177" stroke={TRAIT} strokeWidth="1.8" fill="none" strokeLinecap="round" opacity=".75" />
          <ellipse cx="149" cy="172" rx="4" ry="2.6" fill="#fff" opacity=".35" />

          {/* Sourire. */}
          <g transform="translate(150 196) scale(.8 .78) translate(-150 -196)">
          <path d="M121 193 C135 199 165 199 179 193 C175 213 161 221 150 221 C139 221 125 213 121 193 Z" fill="#4e121c" stroke={TRAIT} strokeWidth="2" />
          <path d="M126 195 C138 200 162 200 174 195 L172 203 C160 206 140 206 128 203 Z" fill="#fff" />
          <path d="M139 214 C144 209 156 209 161 214 C156 219 144 219 139 214 Z" fill="#c4505d" />
          {femme ? (
            <>
              <path d="M119 193 C129 188 141 188 150 191 C159 188 171 188 181 193 C167 197 133 197 119 193 Z" fill={u("levre")} stroke={TRAIT} strokeWidth="1.4" />
              <path d="M126 207 C135 224 165 224 174 207" stroke={u("levre")} strokeWidth="4.2" fill="none" strokeLinecap="round" />
              <path d="M126 207 C135 226 165 226 174 207" stroke={TRAIT} strokeWidth="1.2" fill="none" strokeLinecap="round" />
              <ellipse cx="156" cy="218" rx="5" ry="1.6" fill="#fff" opacity=".5" />
            </>
          ) : (
            <path d="M119 192 C130 188 142 189 150 191 C158 189 170 188 181 192" stroke={TRAIT} strokeWidth="2" fill="none" strokeLinecap="round" />
          )}
          </g>

          {femme ? (
            <>
              <circle cx="86" cy="162" r="3.6" fill={OR} stroke="#8a5d14" strokeWidth=".8" />
              <circle cx="214" cy="162" r="3.6" fill={OR} stroke="#8a5d14" strokeWidth=".8" />
            </>
          ) : null}

          {/* Cheveux sur le dessus quand il n'y a pas de casquette. */}
          {!casquette ? (
            femme ? (
              <g>
                <path d="M84 132 C72 70 108 34 150 34 C192 34 228 70 216 132 C210 108 200 92 186 82 C172 74 158 70 150 64 C142 70 128 74 114 82 C100 92 90 108 84 132 Z" fill={cheveux} stroke={TRAIT} strokeWidth="2.4" />
                <path d="M150 40 L150 64 M112 52 C100 66 94 84 92 104 M188 52 C200 66 206 84 208 104" stroke={mecheClaire} strokeWidth="1.8" fill="none" strokeLinecap="round" opacity=".8" />
              </g>
            ) : (
              <g>
                <path d="M84 124 C74 70 108 36 150 36 C194 36 228 70 216 124 C212 104 204 92 192 84 C176 96 128 98 104 84 C96 94 88 106 84 124 Z" fill={cheveux} stroke={TRAIT} strokeWidth="2.4" />
                <path d="M110 56 C124 48 140 46 156 48 M174 52 C188 58 198 68 204 80" stroke={mecheClaire} strokeWidth="2" fill="none" strokeLinecap="round" opacity=".8" />
              </g>
            )
          ) : null}

          {/* Casquette de pilote. */}
          {casquette ? (
          <g transform="rotate(-3 150 70)">
            <path d="M72 66 C64 36 108 22 150 22 C192 22 236 36 228 66 C200 74 100 74 72 66 Z" fill={u("calot")} stroke={TRAIT} strokeWidth="2.4" />
            <path d="M84 50 C104 40 128 36 150 36" stroke="#6576c8" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".5" />
            <path d="M92 66 L208 66 L206 90 C176 96 124 96 94 90 Z" fill="#161c44" stroke={TRAIT} strokeWidth="2.2" />
            <path d="M95 84 C125 90 175 90 205 84" stroke={OR} strokeWidth="2.8" fill="none" strokeLinecap="round" />
            <path d="M95 78 C125 84 175 84 205 78" stroke={OR} strokeWidth="1.6" fill="none" strokeLinecap="round" opacity=".7" />
            <path d="M90 88 C120 98 180 98 210 88 C206 104 180 112 150 112 C120 112 94 104 90 88 Z" fill="#0b0c14" stroke={TRAIT} strokeWidth="2.2" />
            <path d="M108 98 C128 104 150 105 172 102" stroke="#5f6378" strokeWidth="2.2" fill="none" strokeLinecap="round" opacity=".7" />
            <Insigne x={150} y={52} echelle={0.82} />
          </g>
          ) : null}

          {/* Casque radio. */}
          {casque ? (
            <g>
              <path d="M80 132 C74 28 226 28 220 132" stroke="#2b2d36" strokeWidth="7" fill="none" strokeLinecap="round" />
              <rect x="70" y="122" width="22" height="40" rx="9" fill="#33353f" stroke={TRAIT} strokeWidth="2.2" />
              <rect x="208" y="122" width="22" height="40" rx="9" fill="#33353f" stroke={TRAIT} strokeWidth="2.2" />
              <path d="M80 160 C84 196 104 210 124 208" stroke="#2b2d36" strokeWidth="3.4" fill="none" strokeLinecap="round" />
              <circle cx="126" cy="207" r="5" fill="#2b2d36" stroke={TRAIT} strokeWidth="1.4" />
            </g>
          ) : null}
        </g>
      </g>
    </svg>
  );
}
