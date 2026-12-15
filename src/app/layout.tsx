import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { textes } from "@/i18n";
import { EcranLancement } from "@/components/ecran-lancement";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--police-inter", display: "swap" });

const t = textes();

export const metadata: Metadata = {
    title: { default: t.appli.nom, template: `%s · ${t.appli.nom}` },
    description: t.appli.accroche,
    appleWebApp: { capable: true, title: t.appli.nom, statusBarStyle: "default" },
    robots: { index: false, follow: false },
    icons: {
      icon: [
        { url: "/icones/clair-64.png", media: "(prefers-color-scheme: light)" },
        { url: "/icones/sombre-64.png", media: "(prefers-color-scheme: dark)" },
      ],
      apple: "/icones/clair-180.png",
    },
  };

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { color: "#fbf6e9" },
  ],
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" data-theme="clair" className={inter.variable}>
      <body className="min-h-dvh antialiased">
        <EcranLancement />
        {children}
      </body>
    </html>
  );
}
