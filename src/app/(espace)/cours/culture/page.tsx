import type { Metadata } from "next";
import { EnteteRubrique, ListeFiches } from "@/components/fiches";

export const metadata: Metadata = { title: "Culture aéronautique" };

export default function CoursCulture() {
  return (
    <section className="flex flex-col gap-6">
      <EnteteRubrique titre="Culture aéronautique">
        <p>Des fiches sourcées : chaque information porte sa source, sa date et son niveau de fiabilité, de N1 (officiel) à N4 (méthode ou interprétation).</p>
      </EnteteRubrique>
      <ListeFiches rubrique="culture" />
    </section>
  );
}
