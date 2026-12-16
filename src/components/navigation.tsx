"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";
import { textes } from "@/i18n";
import {
  IconeAdmin,
  IconeAnglais,
  IconeCarnet,
  IconeCopilote,
  IconeCours,
  IconeProfil,
  IconeProgramme,
  IconeResultats,
} from "./icones-nav";

const t = textes();

export const ENTREES = [
  { href: "/", nom: t.nav.carnet, mobile: true, Icone: IconeCarnet },
  { href: "/resultats", nom: t.nav.resultats, mobile: true, Icone: IconeResultats },
  { href: "/programme", nom: t.nav.programme, mobile: true, Icone: IconeProgramme },
  { href: "/cours", nom: t.nav.cours, mobile: true, Icone: IconeCours },
  { href: "/anglais", nom: t.nav.anglais, mobile: true, Icone: IconeAnglais },
  { href: "/communaute", nom: "Communauté", mobile: false, Icone: IconeProfil },
  { href: "/copilote", nom: "Copilote", mobile: false, Icone: IconeCopilote },
  { href: "/profil", nom: t.nav.profil, mobile: true, Icone: IconeProfil },
] as const;

const actif = (chemin: string, href: string) => (href === "/" ? chemin === "/" : chemin === href || chemin.startsWith(href + "/"));

export function useGelNavigation(conteneurRef: { current: HTMLElement | null }, cleActive: string) {
  const gel = useRef<HTMLSpanElement>(null);
  const position = useRef<{ href: string; x: number; y: number; width: number; height: number } | null>(null);

  useLayoutEffect(() => {
    const conteneur = conteneurRef.current;
    const indicateur = gel.current;
    if (!conteneur || !indicateur) return;

    const placer = (autoriserAnimation: boolean) => {
      const lienActif = conteneur.querySelector<HTMLElement>('[aria-current="page"]');
      if (!lienActif) return;
      const cadre = conteneur.getBoundingClientRect();
      const cibleCadre = lienActif.getBoundingClientRect();
      const bordureGauche = Number.parseFloat(getComputedStyle(conteneur).borderLeftWidth) || 0;
      const bordureHaut = Number.parseFloat(getComputedStyle(conteneur).borderTopWidth) || 0;
      const cible = {
        href: lienActif.getAttribute("href") ?? lienActif.dataset.navigationKey ?? "",
        x: cibleCadre.left - cadre.left - bordureGauche,
        y: cibleCadre.top - cadre.top - bordureHaut,
        width: cibleCadre.width,
        height: cibleCadre.height,
      };
      const precedente = position.current;
      const mouvement = indicateur.getBoundingClientRect();
      const rayonActuel = getComputedStyle(indicateur).borderRadius;
      const largeurVisuelle = mouvement.width;
      const hauteurVisuelle = mouvement.height;
      const centreX = mouvement.left + largeurVisuelle / 2 - cadre.left - bordureGauche;
      const centreY = mouvement.top + hauteurVisuelle / 2 - cadre.top - bordureHaut;
      indicateur.getAnimations().forEach((animation) => animation.cancel());
      indicateur.style.width = `${cible.width}px`;
      indicateur.style.height = `${cible.height}px`;

      const animer = autoriserAnimation && precedente !== null && precedente.href !== cible.href && cible.width > 0 && cible.height > 0 && largeurVisuelle > 0 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!animer) {
        indicateur.style.transform = `translate3d(${cible.x}px, ${cible.y}px, 0)`;
        indicateur.style.borderRadius = "999px";
        position.current = cible;
        return;
      }

      const departX = centreX - cible.width / 2;
      const departY = centreY - cible.height / 2;
      const echelleX = largeurVisuelle / cible.width;
      const echelleY = hauteurVisuelle / cible.height;
      const depart = `translate3d(${departX}px, ${departY}px, 0) scale(${echelleX}, ${echelleY})`;
      const deltaX = cible.x - departX;
      const deltaY = cible.y - departY;
      const directionX = Math.sign(deltaX);
      const directionY = Math.sign(deltaY);
      const vertical = Math.abs(deltaY) > Math.abs(deltaX);
      const direction = vertical ? directionY : directionX || 1;
      const milieuX = departX + deltaX * 0.53;
      const milieuY = departY + deltaY * 0.53;
      const avanceGoutte = vertical
        ? `translate3d(${milieuX}px, ${milieuY}px, 0) scaleX(.82) scaleY(1.34) skewY(${-direction * 5}deg)`
        : `translate3d(${milieuX}px, ${milieuY}px, 0) scaleX(1.34) scaleY(.82) skewX(${-direction * 5}deg)`;
      const arriveeGoutte = vertical
        ? `translate3d(${cible.x}px, ${cible.y + direction * 4}px, 0) scaleX(1.07) scaleY(.91)`
        : `translate3d(${cible.x + direction * 4}px, ${cible.y}px, 0) scaleX(.91) scaleY(1.07)`;
      indicateur.style.transform = depart;
      indicateur.style.borderRadius = rayonActuel || "999px";
      position.current = cible;

      const animation = indicateur.animate(
        [
          { offset: 0, transform: depart, borderRadius: rayonActuel || "999px", easing: "cubic-bezier(.22,.7,.25,1)" },
          {
            offset: 0.48,
            transform: avanceGoutte,
            borderRadius: "48% 52% 45% 55% / 54% 46% 58% 42%",
            easing: "cubic-bezier(.18,.72,.28,1)",
          },
          {
            offset: 0.78,
            transform: arriveeGoutte,
            borderRadius: "55% 45% 53% 47% / 45% 56% 44% 55%",
            easing: "cubic-bezier(.2,.8,.25,1)",
          },
          { offset: 1, transform: `translate3d(${cible.x}px, ${cible.y}px, 0) scale(1)`, borderRadius: "999px" },
        ],
        { duration: 300, fill: "forwards" },
      );
      animation.onfinish = () => {
        if (position.current?.href !== cible.href) return;
        indicateur.style.transform = `translate3d(${cible.x}px, ${cible.y}px, 0)`;
        indicateur.style.borderRadius = "999px";
        animation.cancel();
      };
    };

    placer(position.current !== null);
    let dimensions: { width: number; height: number } | null = null;
    const observateur = new ResizeObserver((entrees) => {
      const { width, height } = entrees[0].contentRect;
      if (!dimensions) {
        dimensions = { width, height };
        return;
      }
      if (width === dimensions.width && height === dimensions.height) return;
      dimensions = { width, height };
      placer(false);
    });
    observateur.observe(conteneur);
    return () => observateur.disconnect();
  }, [conteneurRef, cleActive]);

  return gel;
}

export function NavigationLaterale({ admin }: { admin: boolean }) {
  const chemin = usePathname();
  const navigationRef = useRef<HTMLElement>(null);
  const gel = useGelNavigation(navigationRef, chemin);
  const entrees = admin ? [...ENTREES, { href: "/admin", nom: t.nav.admin, mobile: false, Icone: IconeAdmin }] : ENTREES;
  return (
    <nav ref={navigationRef} aria-label={t.nav.navigationPrincipale} className="navigation-laterale">
      <span ref={gel} aria-hidden="true" className="navigation__gel" />
      {entrees.map((e) => (
        <Link
          key={e.href}
          href={e.href}
          aria-current={actif(chemin, e.href) ? "page" : undefined}
          className="navigation-laterale__lien rounded-full px-4 py-2 text-sm"
        >
          {e.nom}
        </Link>
      ))}
    </nav>
  );
}

export function NavigationBas() {
  const chemin = usePathname();
  const liste = useRef<HTMLUListElement>(null);
  const gel = useGelNavigation(liste, chemin);

  return (
    <nav
      aria-label={t.nav.navigationPrincipale}
      className="navigation-bas fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+0.125rem)] z-20 mx-auto w-[calc(100%-1.25rem)] max-w-[34rem] md:hidden"
    >
      <ul ref={liste} className="navigation-bas__liste grid grid-cols-6">
        <li aria-hidden="true" className="navigation-bas__gel-slot">
          <span ref={gel} className="navigation__gel" />
        </li>
        {ENTREES.filter((e) => e.mobile).map((e) => (
          <li key={e.href}>
            <Link
              href={e.href}
              aria-current={actif(chemin, e.href) ? "page" : undefined}
              className="navigation-bas__lien group flex min-h-[4.25rem] flex-col items-center justify-center gap-1 text-[9px] font-semibold sm:text-[10px]"
            >
              <e.Icone taille={22} />
              <span className="navigation-bas__libelle">{e.href === "/anglais" ? "Anglais" : e.nom}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
