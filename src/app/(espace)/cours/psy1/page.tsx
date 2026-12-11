import type { Metadata } from "next";
import { EnteteRubrique, ListeFiches } from "@/components/fiches";

export const metadata: Metadata = { title: "PSY1" };

export default function CoursPsy1() {
  return (
    <section className="flex flex-col gap-6">
      <EnteteRubrique titre="PSY1">
        <p>Air France annonce la journée d&apos;épreuves sans en publier le détail : chaque fiche indique d&apos;où vient l&apos;information et son niveau de fiabilité.</p>
      </EnteteRubrique>
      <ListeFiches rubrique="psy1" />
    </section>
  );
}
