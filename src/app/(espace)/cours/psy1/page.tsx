import type { Metadata } from "next";
import { AVenir } from "@/components/ui";

export const metadata: Metadata = { title: "PSY1" };

export default function CoursPsy1() {
  return (
    <AVenir titre="PSY1" phase={4}>
      <p>Le déroulé de la journée, la préparation matérielle et mentale, et ce qu&apos;il faut savoir des épreuves. Aucun exercice psychotechnique n&apos;est reproduit.</p>
    </AVenir>
  );
}
