"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const CLE = "mycadet-mini-cours-termines-v1";
type Theme = "psy0" | "psy1" | "psy2" | "culture" | "histoire";
type Suivi = Record<Theme, string[]>;

const NOMS: Record<Theme, string> = {
  psy0: "PSY0",
  psy1: "PSY1",
  psy2: "PSY2",
  culture: "Culture aéronautique",
  histoire: "Histoire Air France",
};

function lireSuivi(): Suivi {
  try {
    const valeur: unknown = JSON.parse(localStorage.getItem(CLE) ?? "{}");
    if (!valeur || typeof valeur !== "object") return { psy0: [], psy1: [], psy2: [], culture: [], histoire: [] };
    const suivi = valeur as Partial<Suivi>;
    return {
      psy0: Array.isArray(suivi.psy0) ? suivi.psy0.filter((slug): slug is string => typeof slug === "string") : [],
      psy1: Array.isArray(suivi.psy1) ? suivi.psy1.filter((slug): slug is string => typeof slug === "string") : [],
      psy2: Array.isArray(suivi.psy2) ? suivi.psy2.filter((slug): slug is string => typeof slug === "string") : [],
      culture: Array.isArray(suivi.culture) ? suivi.culture.filter((slug): slug is string => typeof slug === "string") : [],
      histoire: Array.isArray(suivi.histoire) ? suivi.histoire.filter((slug): slug is string => typeof slug === "string") : [],
    };
  } catch {
    return { psy0: [], psy1: [], psy2: [], culture: [], histoire: [] };
  }
}

export function ProgressionTheme({ theme, total }: { theme: Theme; total: number }) {
  const [terminees, setTerminees] = useState(0);
  const pathname = usePathname();

  useEffect(() => {
    const actualiser = () => setTerminees(lireSuivi()[theme].length);
    actualiser();
    window.addEventListener("storage", actualiser);
    window.addEventListener("focus", actualiser);
    window.addEventListener("popstate", actualiser);
    window.addEventListener("mycadet-cours-termine", actualiser);
    return () => {
      window.removeEventListener("storage", actualiser);
      window.removeEventListener("focus", actualiser);
      window.removeEventListener("popstate", actualiser);
      window.removeEventListener("mycadet-cours-termine", actualiser);
    };
  }, [pathname, theme]);

  const compte = Math.min(terminees, total);
  const pourcentage = total > 0 ? (compte / total) * 100 : 0;

  return (
    <span className="flex w-full flex-col gap-1.5 rounded-lg border border-filet bg-carte/95 px-3 py-2 text-encre">
      <span className="flex items-center justify-between gap-3 text-xs font-semibold">
        <span>{NOMS[theme]} · cours terminés</span>
        <span className="tabular-nums">{total > 0 ? `${compte}/${total} · ${Math.round(pourcentage)} %` : "Aucun cours publié"}</span>
      </span>
      {total > 0 ? <span
        className="block h-1.5 overflow-hidden rounded-full bg-surligneur"
        role="progressbar"
        aria-label={`${NOMS[theme]} : cours terminés`}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={compte}
        aria-valuetext={`${compte} cours terminés sur ${total}`}
      >
        <span className="block h-full rounded-full bg-bleu transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${pourcentage}%` }} />
      </span> : null}
    </span>
  );
}

export function MarquerCoursTermine({ theme, slug }: { theme: Theme; slug: string }) {
  useEffect(() => {
    const sentinelle = document.getElementById(`fin-cours-${theme}-${slug}`);
    if (!sentinelle) return;

    const terminer = () => {
      try {
        const suivi = lireSuivi();
        if (suivi[theme].includes(slug)) return;
        localStorage.setItem(CLE, JSON.stringify({ ...suivi, [theme]: [...suivi[theme], slug] }));
        window.dispatchEvent(new Event("mycadet-cours-termine"));
      } catch {
        // Le suivi reste facultatif si le navigateur bloque le stockage local.
      }
    };

    if (typeof IntersectionObserver === "undefined") {
      terminer();
      return;
    }

    const observateur = new IntersectionObserver(([entree]) => {
      if (entree?.isIntersecting) {
        terminer();
        observateur.disconnect();
      }
    });
    observateur.observe(sentinelle);
    return () => observateur.disconnect();
  }, [theme, slug]);

  return <span id={`fin-cours-${theme}-${slug}`} className="block h-px" aria-hidden="true" />;
}
