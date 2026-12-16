import type { Metadata } from "next";
import { ECOUTES } from "@/lib/anglais/pratique";
import { InvitationPremium } from "@/components/premium";
import { accesPremium } from "@/lib/premium/donnees";
import { EnteteAnglais } from "../entete";
import { ExerciceEcoute } from "./exercice";

export const metadata: Metadata = { title: "Compréhension orale" };

export default async function Ecoute() {
  if (!(await accesPremium())) {
    return (
      <section className="flex flex-col gap-6">
        <EnteteAnglais titre="Compréhension orale">
          <p>4 annonces et témoignages lus à voix haute, avec des questions.</p>
        </EnteteAnglais>
        <InvitationPremium>La compréhension orale fait partie de Premium.</InvitationPremium>
      </section>
    );
  }
  return (
    <section className="flex flex-col gap-8">
      <EnteteAnglais titre="Compréhension orale">
        <p>
          Écoute chaque texte (voix anglaise de ton appareil), réponds aux questions, puis lis le texte pour vérifier. Les
          textes sont fictifs et écrits pour MyCadet.
        </p>
      </EnteteAnglais>
      {ECOUTES.map((e) => (
        <ExerciceEcoute key={e.id} ecoute={e} />
      ))}
    </section>
  );
}
