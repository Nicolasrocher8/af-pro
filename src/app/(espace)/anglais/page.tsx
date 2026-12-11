import type { Metadata } from "next";
import { AVenir } from "@/components/ui";

export const metadata: Metadata = { title: "Anglais" };

export default function Anglais() {
  return (
    <AVenir titre="Anglais" phase={4}>
      <p>
        Un parcours du niveau B1 au niveau C1 : vocabulaire aéronautique en révisions espacées, compréhension, et
        conversation avec une intelligence artificielle pour t&apos;entraîner à l&apos;oral.
      </p>
    </AVenir>
  );
}
