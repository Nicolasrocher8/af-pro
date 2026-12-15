import type { Metadata } from "next";
import { DemoInvite } from "@/components/demo-invite";

export const metadata: Metadata = { title: "Mode invité · AF Pro" };

export default function Demo() {
  return <DemoInvite />;
}
