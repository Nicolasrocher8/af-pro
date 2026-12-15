import Link from "next/link";

export function EnteteAnglais({ titre, children }: { titre: string; children?: React.ReactNode }) {
  return (
    <header className="flex flex-col gap-3">
      <Link href="/anglais" className="inline-flex min-h-10 w-fit items-center gap-2 rounded-full border border-filet px-4 text-sm font-medium text-encre transition-colors hover:bg-carte">
        <span aria-hidden="true">←</span> Retour à l’anglais
      </Link>
      <h1 className="font-serif text-3xl font-medium leading-tight sm:text-4xl">{titre}</h1>
      {children ? <div className="max-w-prose text-base leading-7">{children}</div> : null}
    </header>
  );
}
