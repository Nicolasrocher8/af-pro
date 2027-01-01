import Link from "next/link";
import type { ReactNode } from "react";
import type { Pose, Teint } from "@/components/personnage-pilote";
import { PersonnageCarnet } from "@/components/personnage-carnet";
import type { Tenue } from "@/lib/avatar/tenue";

const DESCRIPTIONS: Record<Pose, string> = {
  coucou: "Ton personnage pilote fait coucou",
  pointe: "Ton personnage pilote montre la séance du jour",
  bravo: "Ton personnage pilote lève le pouce et fait un clin d'œil",
  repos: "Ton personnage pilote",
};

/** En-tête du Carnet : la salutation, le personnage pilote, son geste du jour et sa bulle. */
export function CarnetHero({
  titre,
  bulle,
  pilote,
  teint,
  lienCopilote = null,
  pose = "coucou",
  tenue,
}: {
  titre: ReactNode;
  bulle: ReactNode;
  pilote: "femme" | "homme";
  teint: Teint;
  lienCopilote?: string | null;
  /** Geste du personnage, selon la journée. */
  pose?: Pose;
  /** Tenue enregistrée dans le compte. Sans elle (démo), le choix reste sur l'appareil. */
  tenue?: Tenue;
}) {
  return (
    <header className="carnet-hero flex items-end gap-2 rounded-3xl px-5 pt-6 sm:gap-6 sm:px-8 sm:pt-8">
      <span aria-hidden="true" className="carnet-hero__nuage top-6 right-[38%] h-6 w-20 opacity-70" />
      <span aria-hidden="true" className="carnet-hero__nuage top-14 right-[8%] h-4 w-14 opacity-60" />
      <span aria-hidden="true" className="carnet-hero__nuage bottom-10 left-[46%] h-5 w-16 opacity-50" />
      <div className="relative flex min-w-0 flex-1 flex-col gap-4 self-stretch pb-6 sm:gap-5 sm:pb-8">
        <div className="flex items-center gap-4" aria-label="Air France et Pilotest">
          <svg
            aria-label="Air France"
            role="img"
            viewBox="0 0 105 16"
            className="h-5 w-[7.5rem] shrink-0"
          >
            <text x="0" y="12" fill="#00205b" fontFamily="Arial, sans-serif" fontSize="11" fontWeight="700" letterSpacing=".45">AIRFRANCE</text>
            <path d="M91 3h12l-4 3H87z" fill="#ed1c24" />
          </svg>
          <img
            src="https://www.pilotest.com/images/selections/logopilotest.svg"
            alt="Pilotest"
            className="h-7 w-auto shrink-0"
          />
        </div>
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
      <PersonnageCarnet pilote={pilote} teint={teint} pose={pose} titre={DESCRIPTIONS[pose]} tenueCompte={tenue} />
    </header>
  );
}
