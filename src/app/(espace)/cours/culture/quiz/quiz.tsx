"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Bouton, Message } from "@/components/ui";
import { repondre, type Correction } from "./actions";

export type QuestionQuiz = { id: string; enonce: string; choix: string[]; fiche: { slug: string; titre: string } | null };

export function Quiz({ questions }: { questions: QuestionQuiz[] }) {
  const router = useRouter();
  const [rang, setRang] = useState(0);
  const [choisi, setChoisi] = useState<number | null>(null);
  const [correction, setCorrection] = useState<Correction | null>(null);
  const [bonnes, setBonnes] = useState(0);
  const [enCours, demarrer] = useTransition();

  if (rang >= questions.length) {
    return (
      <div className="flex flex-col gap-4 rounded-lg border border-filet bg-carte p-5">
        <p className="font-serif text-2xl">
          {bonnes} bonne{bonnes > 1 ? "s" : ""} réponse{bonnes > 1 ? "s" : ""} sur {questions.length}
        </p>
        <p className="text-sm text-doux">Tes réponses comptent dans la composante « Culture aéronautique » de ton indice.</p>
        <Bouton type="button" onClick={() => router.refresh()} className="self-start">
          Nouveau quiz
        </Bouton>
      </div>
    );
  }

  const q = questions[rang];
  const corrige = correction && !("erreur" in correction) ? correction : null;

  const choisir = (i: number) => {
    if (corrige || enCours) return;
    setChoisi(i);
    demarrer(async () => {
      const r = await repondre(q.id, i);
      setCorrection(r);
      if (!("erreur" in r) && r.correcte) setBonnes((b) => b + 1);
    });
  };

  const suivante = () => {
    setRang((r) => r + 1);
    setChoisi(null);
    setCorrection(null);
  };

  return (
    <div className="flex flex-col gap-4">
      <p className="font-mono text-xs text-doux">
        Question {rang + 1} sur {questions.length}
      </p>
      <h2 className="font-serif text-2xl leading-tight">{q.enonce}</h2>
      <ul className="flex flex-col gap-2">
        {q.choix.map((c, i) => {
          const etat = corrige ? (i === corrige.bonne ? "bonne" : i === choisi ? "fausse" : "neutre") : i === choisi ? "choisi" : "neutre";
          const style = {
            bonne: "border-vert bg-surligneur",
            fausse: "border-erreur",
            choisi: "border-encre",
            neutre: "border-filet",
          }[etat];
          return (
            <li key={i}>
              <button
                type="button"
                onClick={() => choisir(i)}
                disabled={Boolean(corrige) || enCours}
                aria-pressed={i === choisi}
                className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left text-base ${style}`}
              >
                <span>{c}</span>
                {etat === "bonne" ? <span className="text-sm font-semibold text-vert">Bonne réponse</span> : null}
                {etat === "fausse" ? <span className="text-sm font-semibold text-erreur">Ta réponse</span> : null}
              </button>
            </li>
          );
        })}
      </ul>
      {correction && "erreur" in correction ? <Message type="erreur">{correction.erreur}</Message> : null}
      {corrige ? (
        <div className="flex flex-col gap-3">
          <p className="text-base leading-7">
            <span className="font-semibold">{corrige.correcte ? "Exact. " : "Pas tout à fait. "}</span>
            {corrige.explication}
          </p>
          {q.fiche ? (
            <Link href={`/cours/fiche/${q.fiche.slug}`} className="text-sm text-vert underline underline-offset-2">
              Relire la fiche : {q.fiche.titre}
            </Link>
          ) : null}
          <Bouton type="button" onClick={suivante} className="self-start">
            {rang + 1 < questions.length ? "Question suivante" : "Voir mon score"}
          </Bouton>
        </div>
      ) : null}
    </div>
  );
}
