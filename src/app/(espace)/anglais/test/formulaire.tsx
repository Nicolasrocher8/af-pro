"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Bouton, Message } from "@/components/ui";
import { envoyerTest, type ResultatTest } from "../actions";

type Q = { id: string; enonce: string; choix: string[] };

export function FormulaireTest({ questions }: { questions: Q[] }) {
  const [resultat, envoyer, enCours] = useActionState<ResultatTest | null, FormData>(envoyerTest, null);
  const corrige = resultat && !("erreur" in resultat) ? resultat : null;
  const detail = new Map(corrige?.detail.map((d) => [d.id, d]));

  return (
    <form action={envoyer} className="flex flex-col gap-6">
      {corrige ? (
        <div className="flex flex-col gap-2 rounded-lg border border-filet bg-carte p-5" role="status">
          <p className="text-xs font-semibold tracking-wider text-ocre uppercase">Niveau estimé</p>
          <p className="font-serif text-3xl">{corrige.niveau === "A2" ? "A2 ou moins" : corrige.niveau}</p>
          <p className="text-sm text-doux">
            {corrige.bonnes} bonnes réponses sur {corrige.total}. Les corrections sont affichées sous chaque question.
          </p>
          <Link href="/anglais" className="text-sm text-vert underline underline-offset-2">
            ← Retour à l&apos;onglet Anglais
          </Link>
        </div>
      ) : null}
      <ol className="flex flex-col gap-6">
        {questions.map((q, i) => {
          const d = detail.get(q.id);
          return (
            <li key={q.id}>
              <fieldset className="flex flex-col gap-2" disabled={Boolean(corrige)}>
                <legend className="mb-2 text-base leading-6">
                  <span className="font-mono text-xs text-doux">{i + 1}. </span>
                  {q.enonce}
                </legend>
                {q.choix.map((c, j) => (
                  <label
                    key={j}
                    className={`flex min-h-11 items-center gap-3 rounded-lg border px-3 py-2 text-base ${
                      d && j === d.bonne ? "border-vert bg-surligneur" : "border-filet"
                    }`}
                  >
                    <input type="radio" name={q.id} value={j} className="size-5 accent-[var(--vert)]" />
                    {c}
                  </label>
                ))}
                {d ? <p className={`text-sm ${d.juste ? "text-vert" : "text-erreur"}`}>{d.juste ? "Juste" : "La bonne réponse est encadrée en vert."}</p> : null}
              </fieldset>
            </li>
          );
        })}
      </ol>
      {resultat && "erreur" in resultat ? <Message type="erreur">{resultat.erreur}</Message> : null}
      {corrige ? null : (
        <Bouton type="submit" disabled={enCours}>
          Voir mon niveau
        </Bouton>
      )}
    </form>
  );
}
