"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { textes } from "@/i18n";

const t = textes();

export const ENTREES = [
  { href: "/", nom: t.nav.carnet, mobile: true },
  { href: "/resultats", nom: t.nav.resultats, mobile: true },
  { href: "/programme", nom: t.nav.programme, mobile: false },
  { href: "/cours", nom: t.nav.cours, mobile: true },
  { href: "/anglais", nom: t.nav.anglais, mobile: true },
  { href: "/profil", nom: t.nav.profil, mobile: true },
] as const;

const actif = (chemin: string, href: string) => (href === "/" ? chemin === "/" : chemin === href || chemin.startsWith(href + "/"));

export function NavigationLaterale({ admin }: { admin: boolean }) {
  const chemin = usePathname();
  const entrees = admin ? [...ENTREES, { href: "/admin", nom: t.nav.admin, mobile: false }] : ENTREES;
  return (
    <nav aria-label={t.nav.navigationPrincipale} className="flex flex-col gap-1">
      {entrees.map((e) => (
        <Link
          key={e.href}
          href={e.href}
          aria-current={actif(chemin, e.href) ? "page" : undefined}
          className="rounded-full px-4 py-2 text-sm aria-[current=page]:bg-encre aria-[current=page]:text-sur-encre hover:bg-surligneur aria-[current=page]:hover:bg-encre"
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
      className="fixed inset-x-0 bottom-0 z-10 border-t border-filet bg-papier/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {ENTREES.filter((e) => e.mobile).map((e) => (
          <li key={e.href}>
            <Link
              href={e.href}
              aria-current={actif(chemin, e.href) ? "page" : undefined}
              className="group flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] text-doux aria-[current=page]:font-semibold aria-[current=page]:text-encre"
            >
              <span aria-hidden className="h-1 w-5 rounded-full bg-transparent group-aria-[current=page]:bg-vert" />
              {e.nom}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
