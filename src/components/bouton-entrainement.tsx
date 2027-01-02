import { lienEntrainement, libelleEntrainement } from "@/lib/contenus/liens-entrainement";

export function BoutonEntrainement({ theme, slug, source }: { theme: "psy0" | "psy1"; slug: string; source: string }) {
  const href = lienEntrainement(theme, slug, source);
  if (!href) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex w-fit items-center rounded-full border border-bleu/25 bg-surligneur px-4 py-2 text-sm font-bold text-bleu transition hover:border-bleu hover:bg-bleu hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bleu"
    >
      {libelleEntrainement(slug)}
    </a>
  );
}
