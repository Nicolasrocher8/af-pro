import type { Metadata } from "next";
import { EnteteRubrique, ListeFiches } from "@/components/fiches";
import { MarquerParcoursConsulte } from "@/components/progression-cours";

export const metadata: Metadata = { title: "PSY2" };

export default function CoursPsy2() {
  return (
    <section className="flex flex-col gap-6">
      <MarquerParcoursConsulte parcours="psy2" />
      <EnteteRubrique titre="PSY2">
        <p>Entretien individuel, motivation, présentation, gestion du stress et inventaires de personnalité. Rien sur le contenu de l&apos;épreuve de groupe : il est couvert par une charte de confidentialité que les candidats signent.</p>
      </EnteteRubrique>
      <ListeFiches rubrique="psy2" />
    </section>
  );
}
