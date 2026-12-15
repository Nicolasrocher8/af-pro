import Link from "next/link";
import { Logo, Message } from "@/components/ui";
import { textes } from "@/i18n";
import { supabaseConfigured } from "@/lib/supabase/config";

const t = textes();

// Pages de compte : pas de compte à rebours ici (règle du cahier des charges).
export default function LayoutCompte({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col gap-8 px-6 pt-[max(3rem,env(safe-area-inset-top))] pb-10">
      <Link href="/connexion" className="flex items-center gap-2.5 self-start">
        <Logo taille={30} />
        <span className="font-serif text-2xl font-medium">{t.appli.nom}</span>
      </Link>
      <Link href="/demo" className="-mt-5 self-start text-sm text-vert underline underline-offset-2">
        Tester l&apos;application sans compte
      </Link>
      {!supabaseConfigured ? <Message type="erreur">{t.comptes.nonConfigure}</Message> : null}
      {children}
      <footer className="mt-auto flex flex-col gap-2 text-xs leading-5 text-doux">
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
  );
}
