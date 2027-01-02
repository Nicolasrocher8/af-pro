import Link from "next/link";
import { EcranLancement } from "@/components/ecran-lancement";
import { NavigationBas, NavigationLaterale } from "@/components/navigation";
import { Logo, Message } from "@/components/ui";
import { RappelImport } from "@/components/rappel-import";
import { textes } from "@/i18n";
import { getUtilisateur } from "@/lib/supabase/server";
import { seDeconnecter } from "../(compte)/actions";

const t = textes();

export default async function LayoutEspace({ children }: { children: React.ReactNode }) {
  const { supabase, user } = await getUtilisateur();
  let admin = false;
  let importAncien: boolean | null = null;
  let jamaisImporte = false;
  let avatarUrl: string | null = null;
  let avatarPilote = "femme";
  let avatarPiloteTeint = "defaut";
  if (supabase && user) {
    const [{ data: adminData }, { data: dernierImport, error: erreurImport }, { data: profil }] = await Promise.all([
      supabase.rpc("est_admin"),
      supabase.from("imports").select("created_at").order("created_at", { ascending: false }).limit(1).maybeSingle(),
      supabase.from("profiles").select("avatar_path, avatar_pilote, avatar_pilote_teint").eq("id", user.id).maybeSingle(),
    ]);
    admin = adminData === true;
    avatarPilote = profil?.avatar_pilote ?? "femme";
    avatarPiloteTeint = profil?.avatar_pilote_teint ?? "defaut";
    if (profil?.avatar_path) {
      const { data: avatar } = await supabase.storage.from("avatars").createSignedUrl(profil.avatar_path, 60 * 60);
      avatarUrl = avatar?.signedUrl ?? null;
    }
    if (!erreurImport) {
      jamaisImporte = !dernierImport;
      importAncien = !dernierImport || Date.now() - new Date(dernierImport.created_at).getTime() > 14 * 24 * 60 * 60 * 1000;
    }
  }
  return (
    <div className="flex min-h-dvh w-full">
      <EcranLancement />
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-6 border-r border-filet px-4 py-6 lg:w-72 lg:px-5 lg:py-8 md:flex">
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
        </div>
      </aside>
      <div className="mx-auto flex min-w-0 w-full max-w-6xl flex-1 flex-col">
        <main className="flex flex-1 flex-col gap-8 px-5 pt-[max(2rem,env(safe-area-inset-top))] pb-28 md:px-12 md:py-12">
          {!supabase ? <Message type="erreur">{t.comptes.nonConfigure}</Message> : null}
          {importAncien !== null && user ? <RappelImport ancien={importAncien} jamais={jamaisImporte} /> : null}
          {children}
        </main>
      </div>
      <NavigationBas avatarUrl={avatarUrl} avatarPilote={avatarPilote} avatarPiloteTeint={avatarPiloteTeint} />
    </div>
  );
}
