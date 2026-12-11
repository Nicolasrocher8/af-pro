import Link from "next/link";
import { Logo } from "@/components/ui";

export default function Introuvable() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center gap-5 px-6">
      <Logo taille={32} />
      <h1 className="font-serif text-3xl font-medium">Page introuvable</h1>
      <p className="text-base leading-7 text-doux">Cette adresse ne mène à aucune page d&apos;AF Pro. Elle a peut-être changé.</p>
      <Link href="/" className="self-start rounded-full border border-encre px-5 py-2.5 text-sm font-semibold">
        Revenir à l&apos;accueil
      </Link>
    </main>
  );
}
