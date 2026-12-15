import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Inter, Newsreader } from "next/font/google";
import { textes } from "@/i18n";
import { cookies } from "next/headers";
import { COOKIE_LOGO, lireChoixLogo, versionIcone } from "@/lib/logo/logo";
import { getUtilisateur } from "@/lib/supabase/server";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--police-inter", display: "swap" });
const newsreader = Newsreader({ subsets: ["latin"], variable: "--police-newsreader", display: "swap", axes: ["opsz"] });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "600"], variable: "--police-plex-mono", display: "swap" });

const t = textes();

const choixLogo = async () => lireChoixLogo((await cookies()).get(COOKIE_LOGO)?.value);

// L'icône de l'écran d'accueil suit le logo choisi dans le profil (lue au moment de l'ajout à l'écran d'accueil).
export async function generateMetadata(): Promise<Metadata> {
  const v = versionIcone(await choixLogo(), await themeDuProfil());
  return {
    title: { default: t.appli.nom, template: `%s · ${t.appli.nom}` },
    description: t.appli.accroche,
    appleWebApp: { capable: true, title: t.appli.nom, statusBarStyle: "default" },
    robots: { index: false, follow: false },
    icons: { icon: `/icones/${v}-64.png`, apple: `/icones/${v}-180.png` },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f3ec" },
    { media: "(prefers-color-scheme: dark)", color: "#16181d" },
  ],
};

/** Apparence choisie dans le profil ; « systeme » suit le réglage de l'appareil. */
async function themeDuProfil(): Promise<"clair" | "sombre" | undefined> {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return undefined;
  const { data } = await supabase.from("profiles").select("theme").eq("id", user.id).maybeSingle();
  return data?.theme === "clair" || data?.theme === "sombre" ? data.theme : undefined;
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [logo, session] = await Promise.all([choixLogo(), getUtilisateur()]);
  const { supabase, user } = session;
  const { data: profil } = supabase && user ? await supabase.from("profiles").select("theme, apparence").eq("id", user.id).maybeSingle() : { data: null };
  const theme = profil?.theme === "clair" || profil?.theme === "sombre" ? profil.theme : undefined;
  const apparence = profil?.apparence as Record<string, string> | null;
  return (
    <html lang="fr" data-theme={theme} data-logo={logo === "auto" ? undefined : logo} data-preset={apparence?.preset ?? "papier"} data-palette={apparence?.palette ?? "defaut"} data-densite={apparence?.densite ?? "aeree"} data-contraste={apparence?.contraste ?? "normal"} data-verre={apparence?.verre ?? "apple"} data-mouvement={apparence?.mouvement ?? "normal"} data-fond={apparence?.fond ?? "halo"} data-police={apparence?.police ?? "editoriale"} data-coins={apparence?.coins ?? "doux"} className={`${inter.variable} ${newsreader.variable} ${plexMono.variable}`}>
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
