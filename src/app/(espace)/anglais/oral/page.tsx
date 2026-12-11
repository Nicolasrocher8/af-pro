import type { Metadata } from "next";
import { SITUATIONS } from "@/lib/anglais/pratique";
import { InvitationPremium } from "@/components/premium";
import { accesPremium } from "@/lib/premium/donnees";
import { EnteteAnglais } from "../entete";
import { ExerciceOral } from "./exercice";

export const metadata: Metadata = { title: "Expression orale" };

export default async function Oral() {
  if (!(await accesPremium())) {
    return (
      <section className="flex flex-col gap-6">
        <EnteteAnglais titre="Expression orale">
          <p>6 mises en situation d&apos;entretien, avec une réponse modèle et une auto-évaluation.</p>
        </EnteteAnglais>
        <InvitationPremium>L&apos;expression orale fait partie de Premium.</InvitationPremium>
      </section>
    );
  }
  return (
    <section className="flex flex-col gap-8">
      <EnteteAnglais titre="Expression orale">
        <p>
          Lis la consigne, réponds à voix haute pendant environ une minute, puis compare avec la réponse modèle. Tu peux
          aussi écrire ta réponse, ou utiliser la dictée du clavier de ton iPhone. Rien n&apos;est enregistré ni envoyé.
        </p>
      </EnteteAnglais>
      {SITUATIONS.map((s) => (
        <ExerciceOral key={s.id} situation={s} />
      ))}
    </section>
  );
}
