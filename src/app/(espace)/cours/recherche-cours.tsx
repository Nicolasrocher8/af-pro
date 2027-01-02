"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { useSuiviCours, type Theme } from "@/components/progression-cours";

export type CoursCherche = {
  href: string;
  titre: string;
  resume: string;
  rubrique: string;
  /** Mots supplémentaires pris en compte par la recherche (famille de l'exercice). */
  mots?: string;
  premium?: boolean;
  suivi?: { theme: Theme; slug: string };
};

const simplifier = (texte: string) =>
  texte.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const MAX = 8;

/** Recherche dans tous les cours et raccourci vers le prochain cours pas encore terminé. */
export function RechercheCours({ catalogue }: { catalogue: CoursCherche[] }) {
  const [recherche, setRecherche] = useState("");
  const suivi = useSuiviCours();
  const id = useId();
  const mots = simplifier(recherche).split(/\s+/).filter(Boolean);
  const resultats = mots.length
    ? catalogue
        .map((cours) => {
          const titre = simplifier(cours.titre);
          const tout = simplifier(`${cours.titre} ${cours.rubrique} ${cours.mots ?? ""} ${cours.resume}`);
          return { cours, trouve: mots.every((mot) => tout.includes(mot)), dansTitre: mots.every((mot) => titre.includes(mot)) };
        })
        .filter((x) => x.trouve)
        .sort((a, b) => Number(b.dansTitre) - Number(a.dansTitre))
        .map((x) => x.cours)
    : [];
  const termine = (cours: CoursCherche) => Boolean(cours.suivi && suivi?.[cours.suivi.theme].includes(cours.suivi.slug));
  const prochain = suivi ? catalogue.find((cours) => cours.suivi && !cours.premium && !termine(cours)) : undefined;
  const commence = suivi ? Object.values(suivi).some((liste) => liste.length > 0) : false;

  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <label htmlFor={id} className="sr-only">Chercher un cours</label>
        <svg aria-hidden="true" viewBox="0 0 24 24" className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-doux" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
        <input
          id={id}
          type="search"
          value={recherche}
          onChange={(event) => setRecherche(event.target.value)}
          onKeyDown={(event) => { if (event.key === "Escape") setRecherche(""); }}
          placeholder="Calcul, cubes, mémoire…"
          autoComplete="off"
          className="min-h-12 w-full rounded-full border border-filet bg-carte !pr-4 !pl-12 text-base text-encre outline-none placeholder:text-doux focus:border-bleu focus:ring-2 focus:ring-bleu/20"
        />
      </div>

      {mots.length ? (
        <section aria-label="Résultats de la recherche" className="overflow-hidden rounded-2xl border border-filet bg-carte">
          <p role="status" className="px-4 pt-3 pb-2 text-xs font-semibold text-doux">
            {resultats.length === 0
              ? "Aucun cours trouvé. Essaie un mot plus court, comme « calcul » ou « mémoire »."
              : `${resultats.length} cours trouvé${resultats.length > 1 ? "s" : ""}${resultats.length > MAX ? ` · les ${MAX} premiers` : ""}`}
          </p>
          <ul className="divide-y divide-filet">
            {resultats.slice(0, MAX).map((cours) => (
              <li key={cours.href}>
                <Link href={cours.href} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-surligneur">
                  <span className="min-w-0">
                    <span className="block text-xs font-bold tracking-wider text-ocre uppercase">{cours.rubrique}{cours.premium ? " · Premium" : ""}</span>
                    <span className="mt-0.5 block font-semibold text-encre">{cours.titre}</span>
                    <span className="block truncate text-sm text-doux">{cours.resume}</span>
                  </span>
                  <span className="shrink-0 text-sm font-semibold text-bleu">{termine(cours) ? "✓ Terminé" : <span aria-hidden="true">→</span>}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : prochain ? (
        <Link href={prochain.href} className="group flex items-center justify-between gap-4 rounded-2xl border border-filet bg-carte p-4 transition hover:border-bleu sm:px-5">
          <span className="min-w-0">
            <span className="block text-xs font-bold tracking-wider text-ocre uppercase">{commence ? "À suivre" : "Pour commencer"} · {prochain.rubrique}</span>
            <span className="mt-0.5 block text-lg font-semibold text-encre">{prochain.titre}</span>
            <span className="block text-sm text-doux">{prochain.resume}</span>
          </span>
          <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-bleu text-lg text-white transition-transform group-hover:translate-x-0.5">→</span>
        </Link>
      ) : null}
    </div>
  );
}
