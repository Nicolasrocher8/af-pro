import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Inter, Newsreader } from "next/font/google";
import { textes } from "@/i18n";
import { getUtilisateur } from "@/lib/supabase/server";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--police-inter", display: "swap" });
const newsreader = Newsreader({ subsets: ["latin"], variable: "--police-newsreader", display: "swap", axes: ["opsz"] });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "600"], variable: "--police-plex-mono", display: "swap" });

const t = textes();

export const metadata: Metadata = {
  title: { default: t.appli.nom, template: `%s · ${t.appli.nom}` },
  description: t.appli.accroche,
  appleWebApp: { capable: true, title: t.appli.nom, statusBarStyle: "default" },
  robots: { index: false, follow: false },
};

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
  const theme = await themeDuProfil();
  return (
    <html lang="fr" data-theme={theme} className={`${inter.variable} ${newsreader.variable} ${plexMono.variable}`}>
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
