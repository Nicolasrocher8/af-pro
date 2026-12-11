import type { Metadata } from "next";
import { questionsSansReponse } from "@/lib/anglais/test";
import { EnteteAnglais } from "../entete";
import { FormulaireTest } from "./formulaire";

export const metadata: Metadata = { title: "Test de niveau d'anglais" };

export default function TestAnglais() {
  return (
    <section className="flex flex-col gap-6">
      <EnteteAnglais titre="Test de niveau">
        <p>
          24 questions de grammaire et de vocabulaire, de plus en plus difficiles. Réponds sans dictionnaire ; si tu ne sais
          pas, laisse vide. Le résultat est une estimation d&apos;AF Pro, pas une certification.
        </p>
      </EnteteAnglais>
      <FormulaireTest questions={questionsSansReponse()} />
    </section>
  );
}
