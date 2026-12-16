import type { Metadata } from "next";
import { CopilotePage } from "@/components/copilote";
import { PersonnagePilote } from "@/components/personnage-pilote";
import { iaConfiguree } from "@/lib/analyse/ia";

export const metadata: Metadata = { title: "Copilote" };

export default function Copilote() {
  const ia = iaConfiguree();
  return (
    <>
      <header className="flex items-center gap-4">
        <span className="copilote-pastille size-16 shrink-0">
          <PersonnagePilote pilote="homme" teint="clair_moyen" casque buste />
        </span>
        <div>
          <h1 className="font-serif text-3xl font-medium sm:text-4xl">Ton copilote</h1>
          <p className="mt-1 text-sm leading-6 text-doux">
            {ia
              ? "Il t'accompagne pendant toute ta formation. Ses réponses sont générées par IA : pour les sélections, fie-toi aux fiches Cours et à leurs sources."
              : "Il t'accompagne pendant toute ta formation et répond à tes questions sur l'appli, ton programme et tes résultats."}
          </p>
        </div>
      </header>
      <CopilotePage ia={ia} />
      <p className="text-xs leading-5 text-doux">
        La conversation reste sur cet appareil. MyCadet est indépendant d&apos;Air France : le copilote ne connaît pas les décisions de sélection.
      </p>
    </>
  );
}
