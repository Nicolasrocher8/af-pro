"use client";

import { useEffect, useRef, useState } from "react";
import { PersonnagePilote } from "@/components/personnage-pilote";
import type { Teint } from "@/lib/avatar/teint";

type Props = { pilote: "femme" | "homme"; teint: Teint; salue?: boolean; className?: string; titre?: string };

/**
 * Personnage pilote en 3D. Le dessin 2D s'affiche tout de suite, puis le modèle 3D
 * le remplace en fondu dès qu'il est prêt. Sans WebGL, le dessin 2D reste.
 */
export function Pilote3D({ pilote, teint, salue = false, className, titre }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [pret, setPret] = useState(false);

  useEffect(() => {
    let annule = false;
    let detruire: (() => void) | null = null;
    const animer = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    import("./scene")
      .then(({ creerPilote3D }) => {
        if (annule || !canvas.current) return;
        const p = creerPilote3D(canvas.current, { pilote, teint, salue, animer });
        detruire = p.detruire;
        if (process.env.NODE_ENV !== "production") (window as unknown as { __pilote3d?: unknown }).__pilote3d = p;
        requestAnimationFrame(() => !annule && setPret(true));
      })
      .catch(() => {
        /* WebGL indisponible : on garde le dessin 2D */
      });
    return () => {
      annule = true;
      detruire?.();
    };
  }, [pilote, teint, salue]);

  return (
    <div className={["pilote-3d", className].filter(Boolean).join(" ")} role="img" aria-label={titre}>
      <PersonnagePilote pilote={pilote} teint={teint} salue={salue} className={`pilote-3d__secours ${pret ? "pilote-3d__secours--cache" : ""}`} />
      <canvas ref={canvas} aria-hidden="true" className={`pilote-3d__canvas ${pret ? "pilote-3d__canvas--pret" : ""}`} />
    </div>
  );
}
