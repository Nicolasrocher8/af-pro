"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";
import { textes } from "@/i18n";
import {
  IconeAdmin,
  IconeCarnet,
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
  { href: "/profil", nom: t.nav.profil, mobile: true, Icone: IconeProfil },
] as const;

const actif = (chemin: string, href: string, exact = false) => href === "/"
  ? chemin === "/"
  : exact ? chemin === href : chemin === href || chemin.startsWith(href + "/");

const GROUPES_LATERAUX = [
  {
    titre: "Général",
    entrees: [
      { href: "/", nom: t.nav.carnet, Icone: IconeCarnet, exact: true },
      { href: "/resultats", nom: t.nav.resultats, Icone: IconeResultats },
      { href: "/programme", nom: t.nav.programme, Icone: IconeProgramme },
      { href: "/communaute", nom: "Communauté", Icone: IconeProfil },
    ],
  },
  {
    titre: "Préparation",
    entrees: [
      {
        href: "/cours", nom: t.nav.cours, Icone: IconeCours, exact: true,
        sousEntrees: [
          { href: "/cours/psy0", nom: "PSY0" },
          { href: "/cours/psy1", nom: "PSY1" },
          { href: "/cours/psy2", nom: "PSY2" },
          { href: "/cours/culture", nom: "Culture aéronautique" },
          { href: "/cours/histoire-air-france", nom: "Histoire Air France" },
        ],
      },
    ],
  },
  {
    titre: "Outils",
    entrees: [
      {
        href: "/profil", nom: t.nav.profil, Icone: IconeProfil, exact: true,
        sousEntrees: [
          { href: "/profil#profil-aeronautique", nom: "Profil aéronautique" },
          { href: "/profil#identite", nom: "Identité et visibilité" },
          { href: "/profil#preparation", nom: "Préférences" },
          { href: "/profil#compte", nom: "Compte et abonnement" },
        ],
      },
    ],
  },
] as const;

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
        lienActif.scrollIntoView({ block: "nearest" });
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
  return (
    <nav ref={navigationRef} aria-label={t.nav.navigationPrincipale} className="navigation-laterale">
      <span ref={gel} aria-hidden="true" className="navigation__gel" />
      {GROUPES_LATERAUX.map((g) => (
        <section key={g.titre} className="navigation-laterale__groupe">
          <h2 className="navigation-laterale__titre">{g.titre}</h2>
          {g.entrees.map((e) => (
            <div key={e.href} className="navigation-laterale__bloc">
              <Link
                href={e.href}
                aria-current={actif(chemin, e.href, "exact" in e && e.exact) ? "page" : undefined}
                className="navigation-laterale__lien gap-3 rounded-full px-3 py-2 text-sm"
              >
                <e.Icone taille={19} />
                <span>{e.nom}</span>
              </Link>
              {"sousEntrees" in e ? (
                <ul className="navigation-laterale__sous-nav">
                  {e.sousEntrees.map((s) => (
                    <li key={s.href}>
                      <Link href={s.href} aria-current={actif(chemin, s.href) ? "page" : undefined} className="navigation-laterale__sous-lien">
                        <span aria-hidden="true" className="navigation-laterale__repere" />{s.nom}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ))}
        </section>
      ))}
      {admin ? (
        <section className="navigation-laterale__groupe">
          <h2 className="navigation-laterale__titre">Administration</h2>
          <Link href="/admin" aria-current={actif(chemin, "/admin", true) ? "page" : undefined} className="navigation-laterale__lien gap-3 rounded-full px-3 py-2 text-sm">
            <IconeAdmin taille={19} /><span>{t.nav.admin}</span>
          </Link>
          <ul className="navigation-laterale__sous-nav">
            <li><Link href="/admin/contenus" aria-current={actif(chemin, "/admin/contenus") ? "page" : undefined} className="navigation-laterale__sous-lien"><span aria-hidden="true" className="navigation-laterale__repere" />Contenus</Link></li>
            <li><Link href="/admin/premium" aria-current={actif(chemin, "/admin/premium") ? "page" : undefined} className="navigation-laterale__sous-lien"><span aria-hidden="true" className="navigation-laterale__repere" />Premium</Link></li>
          </ul>
        </section>
      ) : null}
    </nav>
  );
}

const TEINTS_AVATAR: Record<string, string> = {
  clair: "🏻",
  clair_moyen: "🏼",
  moyen: "🏽",
  fonce_moyen: "🏾",
  fonce: "🏿",
};

export function NavigationBas({
  avatarUrl,
  avatarPilote,
  avatarPiloteTeint,
}: {
  avatarUrl: string | null;
  avatarPilote: string;
  avatarPiloteTeint: string;
}) {
  const chemin = usePathname();
  const liste = useRef<HTMLUListElement>(null);
  const gel = useGelNavigation(liste, chemin);

  return (
    <nav
      aria-label={t.nav.navigationPrincipale}
      className="navigation-bas fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+0.125rem)] z-20 mx-auto w-[calc(100%-1.25rem)] max-w-[34rem] md:hidden"
    >
      <ul ref={liste} className="navigation-bas__liste grid grid-cols-5">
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
              {e.href === "/profil" && avatarUrl ? (
                <img src={avatarUrl} alt="" className="size-7 rounded-full border-2 border-carte object-cover shadow-sm" />
              ) : e.href === "/profil" ? (
                <span aria-hidden="true" className="grid size-7 place-items-center rounded-full border-2 border-carte bg-surligneur text-base leading-none shadow-sm">
                  {`${avatarPilote === "homme" ? "👨" : "👩"}${TEINTS_AVATAR[avatarPiloteTeint] ?? ""}\u200d✈️`}
                </span>
              ) : (
                <e.Icone taille={22} />
              )}
              <span className="navigation-bas__libelle">{e.nom}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
