import Link from "next/link";
import type { ReactNode } from "react";
import { Pilote3D } from "@/components/pilote-3d/pilote-3d";
import type { Teint } from "@/lib/avatar/teint";

/** En-tête du Carnet : la salutation, le personnage pilote qui fait coucou et sa bulle du jour. */
export function CarnetHero({
  titre,
  bulle,
  pilote,
  teint,
  lienCopilote = "/copilote",
}: {
  titre: ReactNode;
  bulle: ReactNode;
  pilote: "femme" | "homme";
  teint: Teint;
  lienCopilote?: string | null;
}) {
  return (
    <header className="carnet-hero flex items-end gap-2 rounded-3xl px-5 pt-6 sm:gap-6 sm:px-8 sm:pt-8">
      <span aria-hidden="true" className="carnet-hero__nuage top-6 right-[38%] h-6 w-20 opacity-70" />
      <span aria-hidden="true" className="carnet-hero__nuage top-14 right-[8%] h-4 w-14 opacity-60" />
      <span aria-hidden="true" className="carnet-hero__nuage bottom-10 left-[46%] h-5 w-16 opacity-50" />
      <div className="relative flex min-w-0 flex-1 flex-col gap-4 self-stretch pb-6 sm:gap-5 sm:pb-8">
        {titre}
        <div className="carnet-hero__bulle mt-auto flex max-w-xl flex-col gap-2 rounded-2xl bg-carte px-4 py-3 text-sm leading-6 text-encre shadow-sm">
          {bulle}
          {lienCopilote ? (
            <Link href={lienCopilote} className="self-start text-xs font-semibold text-vert underline underline-offset-2">
              Une question ? Demande à ton copilote
            </Link>
          ) : null}
        </div>
      </div>
      <Pilote3D pilote={pilote} teint={teint} salue className="carnet-hero__personnage relative" titre="Ton personnage pilote fait coucou" />
    </header>
  );
}
