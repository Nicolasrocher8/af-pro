"use client";

import { useEffect, useState } from "react";
import { Logo } from "@/components/ui";

import { CLE_INTRO } from "@/components/vitrine/intro-cockpit-script";

/*
 * Intro « cockpit » de la vitrine : les instruments s'allument, la check-list défile, la piste accélère,
 * puis on traverse le pare-brise jusqu'à la page d'accueil. Une fois par visite, jamais avec « réduire les animations ».
 * Le script de `intro-cockpit-script.ts`, posé par la page juste avant, évite tout clignotement avant React.
 */
const DUREE = 4300;
const SORTIE = 700;

const LISTE = ["Systèmes", "Carnet", "Résultats", "Programme", "Cours"];

export function IntroCockpit() {
  const [etat, setEtat] = useState<"vol" | "sortie" | "fini">("vol");

  useEffect(() => {
    const style = document.getElementById("intro-cockpit-style");
    let vue = true;
    try {
      vue = Boolean(sessionStorage.getItem(CLE_INTRO)) || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      sessionStorage.setItem(CLE_INTRO, "1");
    } catch {}
    if (vue) {
      style?.remove();
      const t = window.setTimeout(() => setEtat("fini"), 0);
      return () => window.clearTimeout(t);
    }
    document.documentElement.style.overflow = "hidden";
    const relacher = () => {
      document.documentElement.style.overflow = "";
      style?.remove();
    };
    const t1 = window.setTimeout(() => {
      relacher();
      setEtat("sortie");
    }, DUREE - SORTIE);
    const t2 = window.setTimeout(() => setEtat("fini"), DUREE);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      relacher();
    };
  }, []);

  const passer = () => {
    document.documentElement.style.overflow = "";
    document.getElementById("intro-cockpit-style")?.remove();
    setEtat("sortie");
    window.setTimeout(() => setEtat("fini"), 450);
  };

  if (etat === "fini") return null;

  return (
    <div className={`intro-cockpit ${etat === "sortie" ? "intro-cockpit--sortie" : ""}`}>
        <div aria-hidden className="intro-cockpit__scene">
          {/* Pare-brise : ciel à l'aube, horizon, piste en perspective. */}
          <div className="intro-cockpit__parebrise">
            <div className="intro-cockpit__monde">
              <div className="intro-cockpit__ciel" />
              <div className="intro-cockpit__soleil" />
              <div className="intro-cockpit__nuage intro-cockpit__nuage--a" />
              <div className="intro-cockpit__nuage intro-cockpit__nuage--b" />
              <svg className="intro-cockpit__sol" viewBox="0 0 400 200" preserveAspectRatio="none">
                <rect width="400" height="200" fill="#1a1c2e" />
                <polygon points="186,0 214,0 330,200 70,200" fill="#2a2c40" />
                <line x1="186" y1="0" x2="70" y2="200" stroke="#fbf6e9" strokeOpacity=".7" strokeWidth="1.5" />
                <line x1="214" y1="0" x2="330" y2="200" stroke="#fbf6e9" strokeOpacity=".7" strokeWidth="1.5" />
                <line className="intro-cockpit__axe" x1="200" y1="0" x2="200" y2="200" stroke="#ffe16a" strokeWidth="3" strokeDasharray="10 14" />
              </svg>
            </div>
            <div className="intro-cockpit__reflet" />
          </div>

          {/* Tableau de bord. */}
          <div className="intro-cockpit__tableau">
            <Instrument classe="intro-cockpit__instrument--vitesse" libelle="VITESSE" />
            <div className="intro-cockpit__ecran">
              <div className="intro-cockpit__ecran-tete">
                <Logo taille={22} />
                <span>AF Pro</span>
              </div>
              <ul className="intro-cockpit__liste">
                {LISTE.map((l, i) => (
                  <li key={l} style={{ animationDelay: `${600 + i * 230}ms` }}>
                    <span>{l}</span>
                    <span className="intro-cockpit__ok">✓</span>
                  </li>
                ))}
              </ul>
              <p className="intro-cockpit__pret">Prêt au décollage</p>
            </div>
            <Horizon />
            <Instrument classe="intro-cockpit__instrument--altitude intro-cockpit__instrument--large" libelle="ALT" />
          </div>
          <div className="intro-cockpit__manette">
            <span />
          </div>
        </div>

        <button type="button" onClick={passer} className="intro-cockpit__passer">
          Passer l&apos;intro
        </button>
    </div>
  );
}

function Instrument({ classe, libelle }: { classe: string; libelle: string }) {
  return (
    <div className={`intro-cockpit__instrument ${classe}`}>
      <svg viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="46" fill="#0c0d18" stroke="#3a3c55" strokeWidth="3" />
        {Array.from({ length: 12 }, (_, i) => (
          <line
            key={i}
            x1="50"
            y1="9"
            x2="50"
            y2={i % 3 === 0 ? 18 : 14}
            stroke="#fbf6e9"
            strokeOpacity=".75"
            strokeWidth={i % 3 === 0 ? 2.5 : 1.5}
            transform={`rotate(${i * 30} 50 50)`}
          />
        ))}
        <path d="M 22 72 A 34 34 0 0 1 50 16" fill="none" stroke="#a7e7f6" strokeOpacity=".55" strokeWidth="3" />
        <text x="50" y="68" textAnchor="middle" fontSize="9" fill="#fbf6e9" fillOpacity=".7" fontFamily="inherit" fontWeight="700">
          {libelle}
        </text>
        <g className="intro-cockpit__aiguille">
          <line x1="50" y1="50" x2="50" y2="17" stroke="#ffe16a" strokeWidth="3" strokeLinecap="round" />
        </g>
        <circle cx="50" cy="50" r="4" fill="#ffe16a" />
      </svg>
    </div>
  );
}

function Horizon() {
  return (
    <div className="intro-cockpit__instrument intro-cockpit__instrument--horizon intro-cockpit__instrument--large">
      <svg viewBox="0 0 100 100">
        <defs>
          <clipPath id="intro-horizon">
            <circle cx="50" cy="50" r="44" />
          </clipPath>
        </defs>
        <g clipPath="url(#intro-horizon)">
          <g className="intro-cockpit__assiette">
            <rect x="-20" y="-20" width="140" height="70" fill="#303cda" />
            <rect x="-20" y="50" width="140" height="70" fill="#886b13" />
            <line x1="-20" y1="50" x2="120" y2="50" stroke="#fbf6e9" strokeWidth="1.5" />
            {[-16, -8, 8, 16].map((d) => (
              <line key={d} x1={Math.abs(d) > 10 ? 40 : 44} x2={Math.abs(d) > 10 ? 60 : 56} y1={50 + d} y2={50 + d} stroke="#fbf6e9" strokeOpacity=".8" strokeWidth="1.2" />
            ))}
          </g>
        </g>
        <circle cx="50" cy="50" r="46" fill="none" stroke="#3a3c55" strokeWidth="4" />
        <path d="M 30 52 L 44 52 L 50 58 L 56 52 L 70 52" fill="none" stroke="#ffe16a" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        <circle cx="50" cy="52" r="2" fill="#ffe16a" />
      </svg>
    </div>
  );
}
