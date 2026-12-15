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

/** Résumé visuel simple : compare les cinq derniers résultats aux cinq précédents. */
export function TendanceVisuelle({ e }: { e: StatsEpreuve }) {
  const delta = e.mediane5 !== null && e.medianePrecedente !== null ? e.mediane5 - e.medianePrecedente : null;
  const styles = {
    hausse: { titre: "En progression", icone: "↗", classes: "border-[#2e8b57] bg-[#2e8b57]/10 text-encre" },
    stable: { titre: "Stable", icone: "→", classes: "border-filet bg-surligneur text-encre" },
    baisse: { titre: "À renforcer", icone: "↘", classes: "border-[#c4462b] bg-[#c4462b]/10 text-encre" },
    insuffisant: { titre: "Tendance à préciser", icone: "·", classes: "border-filet bg-surligneur text-encre" },
  }[e.tendance];
  const detail = delta === null
    ? `${e.tentatives} résultat${e.tentatives > 1 ? "s" : ""} · il en faut ${2 * SEUIL_TENTATIVES} pour comparer deux périodes.`
    : `${delta > 0 ? "+" : ""}${nombre(delta)} point${Math.abs(delta) === 1 ? "" : "s"} de Stanine par rapport aux ${SEUIL_TENTATIVES} précédents.`;
  return (
    <div className={`flex items-start gap-3 rounded-lg border p-4 ${styles.classes}`}>
      <span className="font-mono text-3xl font-semibold leading-none" aria-hidden>{styles.icone}</span>
      <div>
        <p className="font-semibold">{styles.titre}</p>
        <p className="mt-1 text-sm leading-5">{detail}</p>
      </div>
    </div>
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
