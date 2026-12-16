import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { Tutoriel } from "./tutoriel";

export const metadata: Metadata = {
  title: "Installer MyCadet sur ton écran d'accueil",
  description: "Ajoute MyCadet à l'écran d'accueil de ton iPhone, de ton téléphone Android ou de ton ordinateur, étape par étape.",
};

export default async function Installer() {
  const hote = (await headers()).get("host") ?? "af-pro-three.vercel.app";
  return (
    <div className="flex flex-col gap-10">
      <header className="flex max-w-2xl flex-col gap-4">
        <p className="text-xs font-semibold tracking-wider text-ocre uppercase">Installation · 30 secondes</p>
        <h1 className="font-serif text-4xl font-medium leading-[1.1] sm:text-5xl">Installe MyCadet sur ton écran d&apos;accueil.</h1>
        <p className="text-lg leading-8 text-doux">
          Pas besoin de l&apos;App Store : MyCadet s&apos;ajoute depuis ton navigateur et s&apos;ouvre ensuite comme une appli,
          en plein écran.
        </p>
        <p className="text-sm text-doux">
          Pas encore de compte ?{" "}
          <Link href="/inscription" className="font-semibold text-vert underline underline-offset-2">
            Crée-le gratuitement
          </Link>{" "}
          : tu peux le faire avant ou après l&apos;installation.
        </p>
      </header>
      <Tutoriel adresse={hote} />
    </div>
  );
}
