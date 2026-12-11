import type { Metadata } from "next";
import { AVenir } from "@/components/ui";

export const metadata: Metadata = { title: "PSY0" };

export default function CoursPsy0() {
  return (
    <AVenir titre="PSY0" phase={4}>
      <p>Comment se déroulent les épreuves en ligne, ce que chacune mesure et comment s&apos;y entraîner. Aucun exercice psychotechnique n&apos;est reproduit : l&apos;entraînement se fait sur Pilotest, AF Pro t&apos;aide à l&apos;organiser.</p>
    </AVenir>
  );
}
