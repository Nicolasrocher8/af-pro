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
    background_color: "#FBF6E9",
    theme_color: "#FBF6E9",
    icons: [
      { src: "/icones/af-pro-light-v3-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icones/af-pro-light-v3-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icones/af-pro-light-v3-180.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
