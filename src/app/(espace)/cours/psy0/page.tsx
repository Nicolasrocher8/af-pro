import type { Metadata } from "next";
import { EnteteRubrique, ListeFiches } from "@/components/fiches";

export const metadata: Metadata = { title: "PSY0" };

export default function CoursPsy0() {
  return (
    <section className="flex flex-col gap-6">
      <EnteteRubrique titre="PSY0">
        <p>Ce qui est officiel sur la présélection en ligne, puis une fiche de méthode par aptitude. Aucun exercice n&apos;est reproduit : l&apos;entraînement se fait sur Pilotest, AF Pro t&apos;aide à l&apos;organiser.</p>
      </EnteteRubrique>
      <ListeFiches rubrique="psy0" />
    </section>
  );
}
