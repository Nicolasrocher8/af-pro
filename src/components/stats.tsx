import { JaugeStanine } from "@/components/ui";
import { SEUIL_TENTATIVES, type StatsEpreuve, type Tendance } from "@/lib/stats/calculs";

const nombre = (x: number) => x.toLocaleString("fr-FR", { maximumFractionDigits: 1 });

/** Tuile chiffrée : libellé, valeur, précision. */
export function Tuile({ libelle, valeur, detail }: { libelle: string; valeur: string; detail?: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border border-filet bg-carte p-4">
      <span className="text-xs text-doux">{libelle}</span>
      <span className="font-mono text-2xl font-semibold">{valeur}</span>
      {detail ? <span className="text-xs text-doux">{detail}</span> : null}
    </div>
  );
}

const TENDANCES: Record<Tendance, { signe: string; texte: string }> = {
  hausse: { signe: "↗", texte: "en hausse" },
  stable: { signe: "→", texte: "stable" },
  baisse: { signe: "↘", texte: "en baisse" },
  insuffisant: { signe: "", texte: `tendance : moins de ${2 * SEUIL_TENTATIVES} tentatives` },
};

/** Tendance : médiane des 5 dernières contre les 5 précédentes, toujours écrite en toutes lettres. */
export function TendanceTexte({ e }: { e: StatsEpreuve }) {
  const t = TENDANCES[e.tendance];
  const ecart = e.mediane5 !== null && e.medianePrecedente !== null ? e.mediane5 - e.medianePrecedente : null;
  return (
    <span className="text-xs text-doux">
      {t.signe ? <span aria-hidden>{t.signe} </span> : null}
      {t.texte}
      {ecart !== null && e.tendance !== "stable" ? ` (${ecart > 0 ? "+" : ""}${nombre(ecart)})` : ""}
    </span>
  );
}

/** Niveau d'une épreuve ou d'une aptitude : jauge + valeur, ou « trop peu de données ». */
export function Niveau({ valeur, n }: { valeur: number | null; n?: number }) {
  if (valeur === null) {
    return <span className="text-xs text-doux">{n !== undefined ? `trop peu de données (${n}/${SEUIL_TENTATIVES})` : "non mesuré"}</span>;
  }
  // Jauge remplie à la case inférieure (6,5 remplit 6 cases), valeur exacte écrite à côté.
  return <JaugeStanine valeur={Math.floor(valeur)} libelle={nombre(valeur)} />;
}

export { nombre };
