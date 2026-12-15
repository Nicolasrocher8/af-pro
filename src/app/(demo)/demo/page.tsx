import type { Metadata } from "next";
import { DemoInvite } from "@/components/demo-invite";

export const metadata: Metadata = { title: "Aperçu de l’application" };

export default function Demo() {
  return <DemoInvite />;
}
