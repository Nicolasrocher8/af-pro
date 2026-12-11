import type { Metadata } from "next";
import { AVenir } from "@/components/ui";

export const metadata: Metadata = { title: "Programme" };

export default function Programme() {
  return (
    <AVenir titre="Programme de la semaine" phase={3}>
      <p>
        Un programme hebdomadaire de séances courtes, de 10 à 25 minutes, construit à partir de tes résultats et de tes
        échéances. Il s&apos;adapte quand tu sautes une séance : rien n&apos;est verrouillé, rien n&apos;est imposé.
      </p>
    </AVenir>
  );
}
