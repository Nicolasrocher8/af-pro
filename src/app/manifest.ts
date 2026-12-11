import type { MetadataRoute } from "next";
import { textes } from "@/i18n";

const t = textes();

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: t.appli.nom,
    short_name: t.appli.nom,
    description: t.appli.accroche,
    lang: "fr",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#F6F3EC",
    theme_color: "#1B2433",
    icons: [
      { src: "/icones/sombre-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icones/sombre-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icones/sombre-180.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
