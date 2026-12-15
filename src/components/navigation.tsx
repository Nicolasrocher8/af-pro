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
      className="navigation-bas fixed inset-x-0 bottom-0 z-10 border-t border-filet bg-carte pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_rgba(29,29,50,.06)] md:hidden"
    >
      <ul className="mx-auto grid max-w-3xl grid-cols-6">
        {ENTREES.filter((e) => e.mobile).map((e) => (
          <li key={e.href}>
            <Link
              href={e.href}
              aria-current={actif(chemin, e.href) ? "page" : undefined}
              className="group flex min-h-[4.5rem] flex-col items-center justify-center gap-0.5 text-[10px] font-semibold text-doux aria-[current=page]:text-bleu sm:text-[11px]"
            >
              <e.Icone taille={24} />
              {e.nom}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
