import type { Metadata } from "next";
import { AVenir, Fiabilite } from "@/components/ui";

export const metadata: Metadata = { title: "Résultats" };

export default function Resultats() {
  return (
    <AVenir titre="Résultats Pilotest" phase={3}>
      <p>
        Tu importeras ici l&apos;export CSV de Pilotest (Mon compte › Tous mes résultats › Exporter). Les exports reprennent
        tout ton historique : les tentatives déjà importées sont reconnues, aucune n&apos;est ajoutée deux fois, aucune
        n&apos;est supprimée, et les Stanines sont conservées telles quelles.
      </p>
      <p className="mt-3">Tu verras ensuite tes statistiques par épreuve, par aptitude et au global.</p>
      <div className="mt-5 font-sans">
        <Fiabilite niveau="N4">Le classement des épreuves par aptitude est une interprétation de leurs noms.</Fiabilite>
      </div>
    </AVenir>
  );
}
