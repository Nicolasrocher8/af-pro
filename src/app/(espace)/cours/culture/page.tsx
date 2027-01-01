import type { Metadata } from "next";
import Link from "next/link";
import { EnteteRubrique, ListeFiches } from "@/components/fiches";
import { bilanQuiz } from "@/lib/contenus/donnees";
import { CULTURE_JOURS, CULTURE_MIN } from "@/lib/stats/indice";
import { MarquerParcoursConsulte } from "@/components/progression-cours";

export const metadata: Metadata = { title: "Culture aéronautique" };

export default async function CoursCulture() {
  const { bonnes, total } = await bilanQuiz();

  return (
    <section className="flex flex-col gap-6">
      <MarquerParcoursConsulte parcours="culture" />
      <EnteteRubrique titre="Culture aéronautique">
        <p>
          Des fiches sourcées : chaque information porte sa source, sa date et son niveau de fiabilité, de N1 (officiel) à
          N4 (méthode ou interprétation).
        </p>
      </EnteteRubrique>
      <Link href="/cours/culture/quiz" className="flex flex-col gap-1 rounded-lg border border-filet bg-carte p-5 hover:border-encre">
        <span className="text-xs font-semibold tracking-wider text-ocre uppercase">Quiz</span>
        <span className="font-serif text-xl">10 questions tirées des fiches</span>
        <span className="text-sm text-doux">
          {total === 0
            ? "Aucune réponse pour l'instant."
            : `${bonnes} bonne${bonnes > 1 ? "s" : ""} réponse${bonnes > 1 ? "s" : ""} sur ${total} ces ${CULTURE_JOURS} derniers jours.`}
          {total < CULTURE_MIN ? ` Ton indice la mesure à partir de ${CULTURE_MIN} réponses.` : ""}
        </span>
      </Link>
      <ListeFiches rubrique="culture" />
    </section>
  );
}
