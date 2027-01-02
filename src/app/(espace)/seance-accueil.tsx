import Link from "next/link";
import { lienPilotest } from "@/lib/programme/liens-pilotest";
import type { Programme } from "@/lib/programme/programme";
import { BoutonSeance } from "./bouton-seance";

const jourLong = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

/** Séance du jour sur l'accueil : exercices, bouton « faite » et prochaine séance proposée. */
export function SeanceAccueil({ programme, aujourdhui, faitesAujourdhui }: { programme: Programme; aujourdhui: string; faitesAujourdhui: number[] }) {
  const aFaire = programme.seances.filter((s) => !s.faite);
  const duJour = aFaire.find((s) => s.jour === aujourdhui) ?? null;
  const suivante = aFaire.filter((s) => s.jour !== null && s.jour > aujourdhui).sort((a, b) => a.jour!.localeCompare(b.jour!))[0] ?? null;
  const restantes = aFaire.length;
  const derniereFaite = faitesAujourdhui.at(-1) ?? null;
  return (
    <section className="flex flex-col gap-5 rounded-xl border border-filet bg-carte p-5 sm:p-6" aria-labelledby="titre-seance-accueil">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-[.14em] text-ocre uppercase">Ton entraînement</p>
          <h2 id="titre-seance-accueil" className="mt-1 font-serif text-2xl font-semibold">Séance du jour</h2>
          <p className="mt-1 text-sm text-doux">Les exercices prévus et leur accès direct sur Pilotest.</p>
        </div>
        {duJour ? (
          <div className="flex shrink-0 items-center gap-2 rounded-full bg-surligneur px-3 py-2 text-sm font-semibold text-encre" aria-label={`${duJour.minutes} minutes, ${duJour.epreuves.length} exercices`}>
            <span aria-hidden="true">◷</span> {duJour.minutes} min · {duJour.epreuves.length} exercice{duJour.epreuves.length === 1 ? "" : "s"}
          </div>
        ) : null}
      </div>

      {derniereFaite ? (
        <div role="status" className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-lg border border-bleu/25 bg-bleu/5 px-4 py-2">
          <p className="text-sm font-semibold"><span aria-hidden="true" className="mr-2 inline-grid size-6 place-items-center rounded-full bg-bleu text-xs text-white">✓</span>Séance {derniereFaite} faite aujourd’hui. Bien joué !</p>
          <BoutonSeance key={`faite-${derniereFaite}`} semaine={programme.semaine} numero={derniereFaite} faite />
        </div>
      ) : null}

      {duJour?.epreuves.length ? (
        <ol className="grid gap-3 sm:grid-cols-2">
          {duJour.epreuves.map((epreuve, index) => {
            const lien = lienPilotest(epreuve.nom);
            return (
              <li key={`${epreuve.nom}-${index}`} className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-filet bg-papier/50">
                {lien.image ? (
                  <img src={lien.image} alt={`Aperçu de l’exercice ${epreuve.nom}`} loading="lazy" className="aspect-[16/9] w-full bg-surligneur object-cover" />
                ) : (
                  <div className="grid aspect-[16/9] place-items-center bg-surligneur text-3xl text-bleu" aria-hidden="true">✈</div>
                )}
                <div className="flex flex-1 flex-col items-start gap-2 p-4">
                  <p className="text-[.65rem] font-bold tracking-wider text-ocre uppercase">Exercice {index + 1}</p>
                  <h3 className="text-lg font-semibold leading-tight">{epreuve.nom}</h3>
                  <p className="text-xs leading-5 text-doux">{epreuve.pourquoi}</p>
                  <a href={lien.href} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-bleu px-4 py-2 text-sm font-semibold text-white transition hover:brightness-95">
                    {lien.action} <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <div className="flex flex-col items-start gap-3 rounded-lg bg-surligneur p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm leading-6 text-doux">
            {restantes === 0
              ? "Toutes les séances prévues cette semaine sont faites. Bien joué !"
              : duJour
                ? `Séance libre de ${duJour.minutes} minutes : choisis les exercices que tu veux sur Pilotest. Importe tes résultats pour recevoir des propositions.`
              : suivante?.jour
                ? <>Prochaine séance proposée <strong className="font-semibold text-encre">{jourLong.format(new Date(`${suivante.jour}T12:00:00Z`))}</strong>{suivante.epreuves.length ? ` : ${suivante.epreuves.map((e) => e.nom).join(", ")}.` : "."}</>
                : `${restantes} séance${restantes === 1 ? "" : "s"} facultative${restantes === 1 ? "" : "s"} encore disponible${restantes === 1 ? "" : "s"} cette semaine, si tu en as envie.`}
          </p>
          <Link href="/programme" className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-full border border-bleu/30 px-4 py-2 text-sm font-semibold text-bleu hover:bg-bleu/5">
            Voir mon programme <span aria-hidden="true" className="ml-2">→</span>
          </Link>
        </div>
      )}

      {duJour ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-filet pt-4">
          <BoutonSeance key={duJour.numero} semaine={programme.semaine} numero={duJour.numero} faite={false} />
          <Link href="/programme" className="shrink-0 text-sm font-semibold text-bleu underline underline-offset-4">Ouvrir mon programme →</Link>
        </div>
      ) : null}
    </section>
  );
}
