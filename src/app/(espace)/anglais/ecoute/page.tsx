import type { Metadata } from "next";
import { ECOUTES } from "@/lib/anglais/pratique";
import { EnteteAnglais } from "../entete";
import { ExerciceEcoute } from "./exercice";

export const metadata: Metadata = { title: "Compréhension orale" };

export default function Ecoute() {
  return (
    <section className="flex flex-col gap-8">
      <EnteteAnglais titre="Compréhension orale">
        <p>
          Écoute chaque texte (voix anglaise de ton appareil), réponds aux questions, puis lis le texte pour vérifier. Les
          textes sont fictifs et écrits pour AF Pro.
        </p>
      </EnteteAnglais>
      {ECOUTES.map((e) => (
        <ExerciceEcoute key={e.id} ecoute={e} />
      ))}
    </section>
  );
}
