import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";
import { textes } from "@/i18n";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--police-inter", display: "swap" });

const t = textes();

export const metadata: Metadata = {
    title: { default: t.appli.nom, template: `%s · ${t.appli.nom}` },
    description: t.appli.accroche,
    appleWebApp: { capable: true, title: t.appli.nom, statusBarStyle: "default" },
    robots: { index: false, follow: false },
    icons: {
      icon: "/icones/af-pro-light-v3-64.png?v=4",
      apple: "/icones/af-pro-light-v3-180.png?v=4",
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
    <html lang="fr" data-theme="clair" className={inter.variable} suppressHydrationWarning>
      <body className="min-h-dvh antialiased">
        <Script id="theme-initial" strategy="beforeInteractive">{`try{var t=localStorage.getItem('mycadet-theme');var d=t==='sombre'||(t!=='clair'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.theme=d?'sombre':'clair'}catch{}`}</Script>
        {children}
      </body>
    </html>
  );
}
