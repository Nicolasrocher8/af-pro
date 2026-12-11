import Link from "next/link";

export function BadgePremium() {
  return <span className="rounded-full border border-ocre px-2 py-0.5 text-[0.7rem] font-semibold tracking-wider text-ocre uppercase">Premium</span>;
}

/** Encart sobre : dit ce que Premium ouvre, sans pression ni compte à rebours. */
export function InvitationPremium({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-filet bg-carte p-5">
      <p className="text-base">{children}</p>
      <p className="text-sm text-doux">
        Premium ouvre toutes les fiches de méthode, toute la culture aéronautique et tout le module d&apos;anglais. Ton suivi
        Pilotest, ton indice et ton programme restent gratuits.
      </p>
      <Link href="/tarifs" className="self-start text-sm font-semibold text-vert underline underline-offset-2">
        Voir les offres
      </Link>
    </div>
  );
}
