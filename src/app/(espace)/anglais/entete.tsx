import Link from "next/link";

export function EnteteAnglais({ titre, children }: { titre: string; children?: React.ReactNode }) {
  return (
    <header className="flex flex-col gap-3">
      <Link href="/anglais" className="text-sm text-doux underline underline-offset-2">
        Anglais
      </Link>
      <h1 className="font-serif text-3xl font-medium leading-tight sm:text-4xl">{titre}</h1>
      {children ? <div className="max-w-prose text-base leading-7">{children}</div> : null}
    </header>
  );
}
