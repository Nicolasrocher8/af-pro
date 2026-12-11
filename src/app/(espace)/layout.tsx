import Link from "next/link";
import { NavigationBas, NavigationLaterale } from "@/components/navigation";
import { Logo, Message } from "@/components/ui";
import { textes } from "@/i18n";
import { getUtilisateur } from "@/lib/supabase/server";
import { seDeconnecter } from "../(compte)/actions";

const t = textes();

export default async function LayoutEspace({ children }: { children: React.ReactNode }) {
  const { supabase, user } = await getUtilisateur();
  let admin = false;
  if (supabase && user) {
    const { data } = await supabase.rpc("est_admin");
    admin = data === true;
  }
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-6xl">
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-8 border-r border-filet px-5 py-8 md:flex">
        <Link href="/" className="flex items-center gap-2.5 px-2">
          <Logo taille={28} />
          <span className="font-serif text-xl font-medium">{t.appli.nom}</span>
        </Link>
        <NavigationLaterale admin={admin} />
        <div className="mt-auto flex flex-col gap-3 px-2 text-xs leading-5 text-doux">
          {user ? (
            <form action={seDeconnecter}>
              <button type="submit" className="underline underline-offset-2 hover:text-encre">
                {t.comptes.deconnexion}
              </button>
            </form>
          ) : null}
          <p>{t.appli.nonOfficielle}</p>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-2.5 px-5 pt-[max(1.25rem,env(safe-area-inset-top))] md:hidden">
          <Logo taille={24} />
          <span className="font-serif text-lg font-medium">{t.appli.nom}</span>
        </header>
        <main className="flex flex-1 flex-col gap-8 px-5 pt-6 pb-28 md:px-12 md:py-12">
          {!supabase ? <Message type="erreur">{t.comptes.nonConfigure}</Message> : null}
          {children}
        </main>
      </div>
      <NavigationBas />
    </div>
  );
}
