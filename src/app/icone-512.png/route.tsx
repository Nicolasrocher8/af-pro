import { icone } from "@/lib/icone";

// Icône 512 px pour l'installation sur Android (zone sûre « maskable » respectée par la marge).
export function GET() {
  return icone(512, 14);
}
