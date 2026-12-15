"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { textes } from "@/i18n";
import {
  IconeAdmin,
  IconeAnglais,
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
  { href: "/anglais", nom: t.nav.anglais, mobile: true, Icone: IconeAnglais },
  { href: "/profil", nom: t.nav.profil, mobile: true, Icone: IconeProfil },
] as const;

const actif = (chemin: string, href: string) => (href === "/" ? chemin === "/" : chemin === href || chemin.startsWith(href + "/"));

export function NavigationLaterale({ admin }: { admin: boolean }) {
  const chemin = usePathname();
  const entrees = admin ? [...ENTREES, { href: "/admin", nom: t.nav.admin, mobile: false, Icone: IconeAdmin }] : ENTREES;
  return (
    <nav aria-label={t.nav.navigationPrincipale} className="flex flex-col gap-1">
      {entrees.map((e) => (
        <Link
          key={e.href}
          href={e.href}
          aria-current={actif(chemin, e.href) ? "page" : undefined}
          className="rounded-full px-4 py-2 text-sm aria-[current=page]:bg-bleu aria-[current=page]:text-white hover:bg-surligneur aria-[current=page]:hover:bg-bleu"
        >
          {e.nom}
        </Link>
      ))}
    </nav>
  );
}

export function NavigationBas() {
  const chemin = usePathname();
  return (
    <nav
      aria-label={t.nav.navigationPrincipale}
      className="navigation-bas fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+0.65rem)] z-20 mx-auto w-[calc(100%-1.25rem)] max-w-[34rem] md:hidden"
    >
      <ul className="navigation-bas__liste grid grid-cols-6">
        {ENTREES.filter((e) => e.mobile).map((e) => (
          <li key={e.href}>
            <Link
              href={e.href}
              aria-current={actif(chemin, e.href) ? "page" : undefined}
              className="navigation-bas__lien group flex min-h-[4.25rem] flex-col items-center justify-center gap-1 text-[9px] font-semibold sm:text-[10px]"
            >
              <e.Icone taille={22} />
              <span className="navigation-bas__libelle">{e.nom}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
