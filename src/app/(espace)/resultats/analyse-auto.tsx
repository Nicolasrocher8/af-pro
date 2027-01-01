import type { ReponseAnalyse } from "@/lib/analyse/controle";
import { IconeIA } from "@/components/icone-ia";

/** Analyse rédigée par l'appli à partir des chiffres (sans IA), recalculée à chaque affichage. */
export function AnalyseAuto({ analyse, tendance }: { analyse: ReponseAnalyse | null; tendance: string }) {
  return (
    <section className="flex flex-col gap-4 rounded-lg border border-filet bg-carte p-5" aria-labelledby="titre-analyse">
      <h2 id="titre-analyse" className="flex flex-wrap items-center gap-x-2 gap-y-1 font-serif text-xl font-medium">
        <span>Analyse de tes résultats par l&apos;IA</span><IconeIA />
      </h2>
      <p className="rounded bg-surligneur px-3 py-2.5 text-sm leading-5">{tendance}</p>
      {analyse ? (
        <>
          <p className="font-serif text-base leading-6">{analyse.bilan}</p>
          {analyse.priorites.length ? (
            <div className="flex flex-col gap-3">
              <h3 className="text-xs font-semibold tracking-wider text-ocre uppercase">Priorités suggérées</h3>
              <ol className="flex flex-col gap-3">
                {analyse.priorites.map((p, i) => (
                  <li key={p.titre} className="flex gap-3">
                    <span className="font-mono text-sm font-semibold text-vert">{i + 1}</span>
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm font-semibold">{p.titre}</span>
                      <span className="text-sm leading-5 text-doux">{p.justification}</span>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          ) : null}
        </>
      ) : (
        <p className="text-sm text-doux">L&apos;analyse s&apos;affiche dès qu&apos;une épreuve compte 5 exercices réalisés.</p>
      )}
      <p className="border-l-2 border-ocre pl-3 text-xs leading-5">
        Calculée par l&apos;appli à partir de tes seuls chiffres, mise à jour à chaque import. Ce n&apos;est ni un avis
        officiel ni une prédiction de réussite.
      </p>
    </section>
  );
}
