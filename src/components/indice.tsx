import Link from "next/link";
import type { Indice } from "@/lib/stats/indice";

/** Barre 0-100 : remplissage vert sur une piste en filet ; la valeur est toujours écrite à côté. */
function Barre({ valeur }: { valeur: number }) {
  return (
    <span className="relative block h-1.5 w-full overflow-hidden rounded-full bg-filet" aria-hidden>
      <span className="absolute inset-y-0 left-0 rounded-full bg-vert" style={{ width: `${valeur}%` }} />
    </span>
  );
}

export function CarteIndice({ indice }: { indice: Indice }) {
  if (indice.valeur === null) {
    return (
      <section className="flex flex-col gap-2 rounded-lg border border-filet bg-carte p-5">
        <h2 className="font-serif text-xl font-medium">Indice de préparation</h2>
        <p className="text-sm leading-5 text-doux">
          Non mesuré : importe ton export Pilotest dans{" "}
          <Link href="/resultats" className="text-vert underline underline-offset-2">
            Résultats
          </Link>{" "}
          pour le calculer.
        </p>
      </section>
    );
  }
  const nonMesurees = indice.composantes.filter((c) => c.valeur === null);
  return (
    <section className="flex flex-col gap-5 rounded-lg border border-filet bg-carte p-5" aria-labelledby="titre-indice">
      <div className="flex flex-col gap-1">
        <h2 id="titre-indice" className="font-serif text-xl font-medium">
          Indice de préparation
        </h2>
        <p className="flex items-baseline gap-2">
          <span className="font-mono text-6xl font-semibold">{indice.valeur}</span>
          <span className="font-mono text-lg text-doux">/ 100</span>
        </p>
        <p className="text-xs leading-5 text-doux">
          Calculé sur {indice.partMesuree} % de la méthode
          {nonMesurees.length ? ` (${nonMesurees.map((c) => c.nom.toLowerCase()).join(" et ")} : non mesurés)` : ""}.
        </p>
      </div>

      <ul className="flex flex-col gap-4">
        {indice.composantes.map((c) => (
          <li key={c.id} className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm font-semibold">
                {c.nom} <span className="font-normal text-doux">· {c.poids} %</span>
              </span>
              <span className={`font-mono text-sm ${c.valeur === null ? "text-doux" : "font-semibold"}`}>
                {c.valeur === null ? "non mesuré" : `${c.valeur} / 100`}
              </span>
            </div>
            {c.valeur !== null ? <Barre valeur={c.valeur} /> : null}
            <p className="text-xs leading-5 text-doux">{c.detail}</p>
          </li>
        ))}
      </ul>

      <p className="border-l-2 border-ocre pl-3 text-xs leading-5">
        Une aide pour organiser ton entraînement, <strong>pas une probabilité de réussite</strong>. Les sélections Air France
        n&apos;utilisent pas cet indice.
      </p>
    </section>
  );
}
