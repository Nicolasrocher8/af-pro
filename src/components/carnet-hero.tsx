import type { ReactNode } from "react";

/** En-tête du Carnet : les logos et la salutation. */
export function CarnetHero({ titre }: { titre: ReactNode }) {
  return (
    <header className="carnet-hero rounded-3xl px-5 py-6 sm:px-8 sm:py-8">
      <span aria-hidden="true" className="carnet-hero__nuage top-6 right-[38%] h-6 w-20 opacity-70" />
      <span aria-hidden="true" className="carnet-hero__nuage top-14 right-[8%] h-4 w-14 opacity-60" />
      <span aria-hidden="true" className="carnet-hero__nuage bottom-10 left-[46%] h-5 w-16 opacity-50" />
      <div className="relative flex min-w-0 flex-col gap-4 sm:gap-5">
        <div className="flex items-center gap-4" aria-label="Air France et Pilotest">
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/4/44/Air_France_Logo.svg"
            alt="Air France"
            className="h-auto w-[9rem] shrink-0"
          />
          <img
            src="https://www.pilotest.com/images/selections/logopilotest.svg"
            alt="Pilotest"
            className="h-7 w-auto shrink-0"
          />
        </div>
        {titre}
      </div>
    </header>
  );
}
