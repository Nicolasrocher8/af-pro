import Link from "next/link";
import { Logo, Message } from "@/components/ui";
import { textes } from "@/i18n";
import { supabaseConfigured } from "@/lib/supabase/config";

const t = textes();

// Pages de compte : pas de compte à rebours ici (règle du cahier des charges).
export default function LayoutCompte({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      {/* Bandeau de ciel, dans l'esprit de l'intro : le nom et un accès sans compte. */}
      <header className="compte-ciel px-6 pt-[max(2.5rem,env(safe-area-inset-top))] pb-16 text-white">
        <div className="mx-auto flex w-full max-w-sm flex-col gap-3">
          <Link href="/decouvrir" className="flex items-center gap-2.5 self-start">
            <Logo taille={30} />
            <span className="font-serif text-2xl font-medium">{t.appli.nom}</span>
          </Link>
          <Link href="/demo" className="self-start text-sm text-white/85 underline underline-offset-2 hover:!text-white">
            Tester l&apos;application sans compte
          </Link>
        </div>
      </header>
      <main className="mx-auto -mt-10 flex w-full max-w-sm flex-1 flex-col gap-8 px-4 pb-10">
        <div className="compte-carte flex flex-col gap-8 rounded-[1.7rem] border border-filet bg-carte px-5 py-7 shadow-[0_24px_60px_-30px_rgba(29,29,50,0.45)]">
          {!supabaseConfigured ? <Message type="erreur">{t.comptes.nonConfigure}</Message> : null}
          {children}
        </div>
        <footer className="mt-auto flex flex-col gap-2 px-2 text-xs leading-5 text-doux">
          <p className="flex gap-4">
            <Link href="/conditions" className="underline underline-offset-2">
              Conditions d&apos;utilisation
            </Link>
            <Link href="/confidentialite" className="underline underline-offset-2">
              Confidentialité
            </Link>
          </p>
        </footer>
      </main>
    </div>
  );
}
