import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CourbeStanine } from "@/components/courbe-stanine";
import { Niveau, TendanceVisuelle, Tuile, nombre } from "@/components/stats";
import { JaugeStanine } from "@/components/ui";
import { PositionStanine } from "@/components/position-stanine";
import { SEUIL_TENTATIVES } from "@/lib/stats/calculs";
import { chargerStats } from "@/lib/stats/donnees";

export const metadata: Metadata = { title: "Épreuve" };

const dateHeure = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Paris" });

export default async function Epreuve({ searchParams }: PageProps<"/resultats/epreuve">) {
  const { nom } = await searchParams;
  if (typeof nom !== "string") notFound();
  const stats = await chargerStats();
  const e = stats?.epreuves.find((x) => x.epreuve === nom);
  if (!e) notFound();
  const aptitude = stats!.aptitudes.find((a) => a.id === (e.aptitudeId ?? "non-classee"));

  return (
    <>
      <header className="flex flex-col gap-2">
        <Link href="/resultats" className="text-sm text-vert underline underline-offset-2">
          ← Résultats
        </Link>
        <h1 className="font-serif text-3xl font-medium sm:text-4xl">{e.epreuve}</h1>
        <p className="text-sm text-doux">{aptitude ? `${aptitude.nom} (classement interprété, N4)` : "Non classée"}</p>
      </header>

      <section aria-label="Chiffres clés" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tuile libelle="Exercices réalisés" valeur={String(e.tentatives)} />
        <Tuile
          libelle="Médiane sur 5 exercices réalisés"
          valeur={e.mediane5 === null ? "—" : nombre(e.mediane5)}
          detail={e.mediane5 === null ? `trop peu de données (${e.tentatives}/${SEUIL_TENTATIVES} exercices réalisés)` : "Stanine"}
        />
        <Tuile libelle="Meilleure Stanine" valeur={String(e.meilleureStanine)} />
        <Tuile libelle="Score moyen (5 dernières)" valeur={e.scoreMoyen5 === null ? "—" : `${nombre(e.scoreMoyen5)} %`} />
      </section>

      <PositionStanine stanine={e.derniereStanine} />

      <section className="flex flex-col gap-3">
        <div>
          <h2 className="font-serif text-xl font-medium">Évolution de la Stanine</h2>
          <p className="mt-1 text-sm text-doux">Comparaison des résultats des 5 derniers exercices réalisés avec les 5 précédents.</p>
        </div>
        <TendanceVisuelle e={e} />
        <CourbeStanine points={e.serie} titre={e.epreuve} />
        <div className="flex items-center gap-3 text-sm">
          <span className="text-doux">Niveau actuel</span>
          <Niveau valeur={e.mediane5} n={e.tentatives} />
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-serif text-xl font-medium">Tous les exercices réalisés</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-encre text-doux">
              <tr>
                <th className="py-2 pr-4 font-normal">Date</th>
                <th className="py-2 pr-4 text-right font-normal">Score</th>
                <th className="py-2 font-normal">Stanine</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-filet tabular-nums">
              {[...e.serie].reverse().map((t, i) => (
                <tr key={`${t.faiteLe}-${i}`}>
                  <td className="py-2 pr-4">{dateHeure.format(new Date(t.faiteLe))}</td>
                  <td className="py-2 pr-4 text-right font-mono">{t.scorePct} %</td>
                  <td className="py-2">
                    <JaugeStanine valeur={t.stanine} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
