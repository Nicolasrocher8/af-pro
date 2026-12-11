import type { Metadata } from "next";
import { AVenir } from "@/components/ui";

export const metadata: Metadata = { title: "Culture aéronautique" };

export default function CoursCulture() {
  return (
    <AVenir titre="Culture aéronautique" phase={4}>
      <p>Une bibliothèque de fiches sourcées : chaque information porte sa source, sa date et son niveau de fiabilité, de N1 (officiel) à N4 (hypothèse).</p>
    </AVenir>
  );
}
