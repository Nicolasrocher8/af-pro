import type { Metadata } from "next";
import { AVenir } from "@/components/ui";

export const metadata: Metadata = { title: "PSY2" };

export default function CoursPsy2() {
  return (
    <AVenir titre="PSY2" phase={4}>
      <p>L&apos;entretien, les inventaires de personnalité et l&apos;épreuve de groupe. Le contenu de l&apos;épreuve de groupe est confidentiel : AF Pro n&apos;en publie aucun sujet. Les cours portent sur la posture, la motivation et la connaissance du métier.</p>
    </AVenir>
  );
}
