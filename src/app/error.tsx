"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Logo } from "@/components/ui";

export default function Erreur({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center gap-5 px-6">
      <Logo taille={32} />
      <h1 className="font-serif text-3xl font-medium">Un problème est survenu</h1>
      <p className="text-base leading-7 text-doux">
        La page n&apos;a pas pu s&apos;afficher. Tes données ne sont pas touchées. Réessaie dans un instant.
      </p>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => retry()} className="rounded-full bg-encre px-5 py-2.5 text-sm font-semibold text-sur-encre">
          Réessayer
        </button>
        <Link href="/" className="rounded-full border border-encre px-5 py-2.5 text-sm font-semibold">
          Revenir à l&apos;accueil
        </Link>
      </div>
    </main>
  );
}
