import Link from "next/link";
import { Logo } from "@/components/ui";
import { textes } from "@/i18n";
import { getUtilisateur } from "@/lib/supabase/server";

const t = textes();

// Pages publiques : présentation, tarifs et pages juridiques. Aucun compte à rebours, aucune pression.
export default async function LayoutPublic({ children }: { children: React.ReactNode }) {
  const { user } = await getUtilisateur();
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col gap-10 px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-10 md:px-8">
      <header className="entete-public sticky top-[max(0.75rem,env(safe-area-inset-top))] z-40 flex items-center justify-between gap-4 rounded-full border border-white/70 bg-carte/80 py-2 pr-2 pl-4 shadow-[0_12px_32px_-14px_rgba(29,29,50,0.45)] backdrop-blur-xl">
        <Link href={user ? "/" : "/decouvrir"} className="flex shrink-0 items-center gap-2.5 whitespace-nowrap">
          <Logo taille={28} />
          <span className="font-serif text-xl font-medium">{t.appli.nom}</span>
        </Link>
        <nav className="flex items-center gap-3 text-sm whitespace-nowrap sm:gap-4">
          <Link href="/demo" className="hidden underline-offset-2 hover:underline sm:inline">
            Mode invité
          </Link>
          <Link href="/tarifs" className="underline-offset-2 hover:underline">
            Tarifs
          </Link>
          {user ? (
            <Link href="/" className="rounded-full border border-encre px-4 py-2 font-semibold">
              Mon carnet
            </Link>
          ) : (
            <Link href="/connexion" className="rounded-full border border-encre px-4 py-2 font-semibold">
              Connexion
            </Link>
          )}
        </nav>
      </header>
      <main className="flex flex-1 flex-col gap-10">{children}</main>
      <footer className="flex flex-col gap-2 border-t border-filet pt-6 text-xs leading-5 text-doux">
        <p className="flex flex-wrap gap-x-4 gap-y-1">
          <Link href="/mentions-legales" className="underline underline-offset-2">
            Mentions légales
          </Link>
          <Link href="/conditions-de-vente" className="underline underline-offset-2">
            Conditions de vente
          </Link>
          <Link href="/conditions" className="underline underline-offset-2">
            Conditions d&apos;utilisation
          </Link>
          <Link href="/confidentialite" className="underline underline-offset-2">
            Confidentialité
          </Link>
        </p>
      </footer>
    </div>
  );
}
