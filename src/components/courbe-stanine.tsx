"use client";

import { useEffect, useRef, useState } from "react";

type Point = { faiteLe: string; stanine: number; scorePct: number };

const H = 260;
const M = { haut: 16, droite: 16, bas: 32, gauche: 36 };
const hauteur = H - M.haut - M.bas;

const dateHeure = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Paris" });

/**
 * Stanines d'une épreuve, de la plus ancienne tentative à la plus récente (espacement régulier :
 * l'axe compte les tentatives, la date est donnée au survol et dans le tableau).
 * Une seule série : pas de légende. Survol et flèches du clavier : repère vertical + infobulle.
 */
export function CourbeStanine({ points, titre }: { points: Point[]; titre: string }) {
  const [actif, setActif] = useState<number | null>(null);
  // Le dessin prend la largeur réelle de son cadre : le texte garde sa taille sur iPhone comme sur Mac.
  const [L, setL] = useState(640);
  const cadre = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const el = cadre.current;
    if (!el) return;
    const obs = new ResizeObserver(([e]) => setL(Math.max(240, Math.round(e.contentRect.width))));
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  const n = points.length;
  if (n === 0) return null;
  const largeur = L - M.gauche - M.droite;

  const x = (i: number) => M.gauche + (n === 1 ? largeur / 2 : (i * largeur) / (n - 1));
  const y = (s: number) => M.haut + ((9 - s) * hauteur) / 8;
  const trace = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.stanine).toFixed(1)}`).join("");
  const debutRecent = Math.max(0, n - 5);
  const traceRecente = points.slice(debutRecent).map((pt, j) => `${j ? "L" : "M"}${x(debutRecent + j).toFixed(1)},${y(pt.stanine).toFixed(1)}`).join("");
  const marqueurs = n <= 40;

  const viser = (clientX: number) => {
    const r = svg.current?.getBoundingClientRect();
    if (!r) return;
    const xl = ((clientX - r.left) / r.width) * L;
    const i = n === 1 ? 0 : Math.round(((xl - M.gauche) / largeur) * (n - 1));
    setActif(Math.max(0, Math.min(n - 1, i)));
  };
  const clavier = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      setActif((a) => Math.max(0, Math.min(n - 1, (a ?? n - 1) + (e.key === "ArrowRight" ? 1 : -1))));
    } else if (e.key === "Home") setActif(0);
    else if (e.key === "End") setActif(n - 1);
  };
  const p = actif !== null ? points[actif] : null;

  return (
    <figure className="flex flex-col gap-2">
      <div ref={cadre} className="relative">
        <svg
          ref={svg}
          viewBox={`0 0 ${L} ${H}`}
          className="w-full touch-pan-y outline-none focus-visible:outline-2 focus-visible:outline-vert"
          role="img"
          aria-label={`${titre} : ${n} tentatives. Utilise les flèches pour parcourir les valeurs, ou lis le tableau ci-dessous.`}
          tabIndex={0}
          onPointerMove={(e) => viser(e.clientX)}
          onPointerDown={(e) => viser(e.clientX)}
          onPointerLeave={() => setActif(null)}
          onKeyDown={clavier}
          onBlur={() => setActif(null)}
        >
          {[1, 3, 5, 7, 9].map((s) => (
            <g key={s}>
              <line x1={M.gauche} x2={L - M.droite} y1={y(s)} y2={y(s)} className="stroke-filet" strokeWidth={1} />
              <text x={M.gauche - 8} y={y(s) + 4} textAnchor="end" className="fill-doux font-mono text-[12px]">
                {s}
              </text>
            </g>
          ))}
          <text x={M.gauche} y={H - 8} className="fill-doux text-[12px]">
            plus ancienne
          </text>
          <text x={L - M.droite} y={H - 8} textAnchor="end" className="fill-doux text-[12px]">
            plus récente
          </text>
          <path d={trace} fill="none" className="stroke-doux" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
          <path d={traceRecente} fill="none" className="stroke-vert" strokeWidth={4.5} strokeLinejoin="round" strokeLinecap="round" />
          {marqueurs
            ? points.map((pt, i) => (
                <circle key={i} cx={x(i)} cy={y(pt.stanine)} r={i >= debutRecent ? 6 : 4} className={`${i >= debutRecent ? "fill-vert" : "fill-doux"} stroke-papier`} strokeWidth={2} />
              ))
            : (
                <circle cx={x(n - 1)} cy={y(points[n - 1].stanine)} r={6} className="fill-vert stroke-papier" strokeWidth={2} />
              )}
          {p && actif !== null ? (
            <g pointerEvents="none">
              <line x1={x(actif)} x2={x(actif)} y1={M.haut} y2={H - M.bas} className="stroke-encre" strokeWidth={1} />
              <circle cx={x(actif)} cy={y(p.stanine)} r={5} className="fill-encre stroke-papier" strokeWidth={2} />
            </g>
          ) : null}
        </svg>
        {p && actif !== null ? (
          <div
            className="pointer-events-none absolute top-1 rounded border border-filet bg-carte px-3 py-2 text-xs shadow-sm"
            style={x(actif) > L / 2 ? { right: `${((L - x(actif)) / L) * 100 + 2}%` } : { left: `${(x(actif) / L) * 100 + 2}%` }}
            aria-live="polite"
          >
            <p className="font-mono text-sm font-semibold">Stanine {p.stanine}</p>
            <p className="text-doux">Score {p.scorePct} %</p>
            <p className="text-doux">
              {dateHeure.format(new Date(p.faiteLe))} · n° {actif + 1}/{n}
            </p>
          </div>
        ) : null}
      </div>
    </figure>
  );
}
