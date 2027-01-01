"use client";

import { useActionState } from "react";
import { IconeIA } from "@/components/icone-ia";
import { Bouton, Message } from "@/components/ui";
import { analyser, type EtatAnalyse } from "./actions-analyse";

export type AnalyseEnregistree = {
  created_at: string;
  tentatives: number;
  bilan: string;
  priorites: { titre: string; justification: string }[];
};

const dateHeure = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Paris" });

export function AnalyseIA({
  derniere,
  disponible,
  nouvelles,
  analysable,
  tendance,
}: {
  derniere: AnalyseEnregistree | null;
  disponible: boolean;
  nouvelles: boolean;
  analysable: boolean;
  tendance: string;
}) {
  const [etat, lancer, enCours] = useActionState<EtatAnalyse, FormData>(() => analyser(), { message: null, erreur: false });

  return (
    <section className="flex flex-col gap-4 rounded-lg border border-filet bg-carte p-5" aria-labelledby="titre-analyse">
      <div className="flex flex-col gap-1">
        <h2 id="titre-analyse" className="flex flex-wrap items-center gap-x-2 gap-y-1 font-serif text-xl font-medium">
          <span>Analyse de tes résultats par l&apos;IA</span><IconeIA />
        </h2>
        {derniere ? (
          <p className="text-xs text-doux">
            Du {dateHeure.format(new Date(derniere.created_at))}, sur {derniere.tentatives} exercices réalisés.
          </p>
        ) : null}
      </div>

      {derniere ? (
        <>
          <p className="font-serif text-base leading-6">{derniere.bilan}</p>
          <ol className="flex flex-col gap-3">
            {derniere.priorites.map((p, i) => (
              <li key={i} className="flex gap-3">
                <span className="font-mono text-sm font-semibold text-vert">{i + 1}</span>
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-semibold">{p.titre}</span>
                  <span className="text-sm leading-5 text-doux">{p.justification}</span>
                </div>
              </li>
            ))}
          </ol>
        </>
      ) : null}

      <p className="rounded bg-surligneur px-3 py-2.5 text-sm leading-5">{tendance}</p>

      {!disponible ? (
        <p className="text-sm text-doux">Analyse non disponible pour l&apos;instant. Tes statistiques restent complètes ci-dessous.</p>
      ) : !analysable ? (
        <p className="text-sm text-doux">L&apos;analyse s&apos;ouvre dès qu&apos;une épreuve compte 5 exercices réalisés.</p>
      ) : nouvelles ? (
        <form action={lancer}>
          <Bouton type="submit" variante={derniere ? "contour" : "plein"} disabled={enCours}>
            {enCours ? "Analyse en cours…" : derniere ? "Mettre à jour l'analyse" : "Analyser mes résultats"}
          </Bouton>
        </form>
      ) : (
        <p className="text-xs text-doux">À jour : pas de nouvel exercice réalisé depuis cette analyse.</p>
      )}
      {etat.message ? <Message type={etat.erreur ? "erreur" : "info"}>{etat.message}</Message> : null}

      <p className="border-l-2 border-ocre pl-3 text-xs leading-5">
        Rédigée par une IA (Claude Haiku) à partir de tes seuls chiffres ; chaque nombre cité est vérifié par l&apos;appli.
        Ce n&apos;est ni un avis officiel ni une prédiction de réussite.
      </p>
    </section>
  );
}
