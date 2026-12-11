import { ImageResponse } from "next/og";

// Logo « Carnet » sur fond encre, pour les icônes en PNG (écran d'accueil iPhone, Android).
const SVG = (marge: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-marge} ${-marge} ${48 + 2 * marge} ${48 + 2 * marge}"><path d="M24 4 L41 14 L41 34 L24 44 L7 34 L7 14 Z" fill="none" stroke="#F6F3EC" stroke-width="2.4" stroke-linejoin="round"/><circle cx="24" cy="24" r="3.6" fill="#6FC3BB"/><path d="M2 38 L46 10" stroke="#6FC3BB" stroke-width="2.4"/></svg>`;

export function icone(taille: number, marge = 10) {
  const src = `data:image/svg+xml;base64,${Buffer.from(SVG(marge)).toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#1B2433" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} width={taille} height={taille} alt="" />
      </div>
    ),
    { width: taille, height: taille },
  );
}
