"use client";

import { useState } from "react";

const QUESTIONS = [
  {
    question: "Quand Air France est-elle créée ?",
    choix: ["En 1919", "Le 30 août 1933", "Le 7 octobre 1946"],
    bonne: 1,
    explication: "La compagnie est créée le 30 août 1933 par le rapprochement de transporteurs français. Son inauguration officielle a lieu le 7 octobre au Bourget.",
  },
  {
    question: "Quel appareil inaugure la liaison Paris–New York d’Air France en 1946 ?",
    choix: ["Le Douglas DC-4", "La Caravelle", "Le Boeing 747"],
    bonne: 0,
    explication: "La liaison ouvre en juillet 1946 en Douglas DC-4. Le voyage prend près de 24 heures et comprend des escales.",
  },
  {
    question: "À quoi sert un hub comme celui de Paris-CDG ?",
    choix: ["À regrouper les seuls vols long-courriers", "À coordonner les arrivées et départs pour faciliter les correspondances", "À remplacer les compagnies partenaires"],
    bonne: 1,
    explication: "Le hub organise les vols en plages d’arrivées et de départs afin de relier des trajets et des réseaux différents.",
  },
  {
    question: "Quelle différence importante faut-il retenir à propos d’Air France et de KLM ?",
    choix: ["Le groupe créé en 2004 réunit deux marques qui conservent leur identité", "Air France devient une filiale de SkyTeam", "KLM devient le nom commercial d’Air France"],
    bonne: 0,
    explication: "Le groupe Air France-KLM est créé en 2004. Air France et KLM restent deux compagnies et marques commerciales distinctes.",
  },
  {
    question: "Quelles sont les trois activités principales présentées dans cette fiche ?",
    choix: ["Passagers, fret et maintenance aéronautique", "Aéroports, hôtels et trains", "Formation, construction et contrôle aérien"],
    bonne: 0,
    explication: "Le transport de passagers, le fret et l’ingénierie-maintenance forment trois métiers majeurs et complémentaires.",
  },
  {
    question: "Que signifie l’annonce d’Aravel Group en décembre 2026 pour Air France ?",
    choix: ["La marque Air France disparaît immédiatement", "Air France reste une marque commerciale sous une bannière de groupe annoncée", "KLM devient la seule compagnie du groupe"],
    bonne: 1,
    explication: "Le groupe annonce une nouvelle bannière corporate, tout en conservant Air France, KLM et Transavia comme marques commerciales.",
  },
] as const;

export function QuizHistoire() {
  const [index, setIndex] = useState(0);
  const [choix, setChoix] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const fini = index >= QUESTIONS.length;
  const question = QUESTIONS[index];

  function repondre(numero: number) {
    if (choix !== null || fini) return;
    setChoix(numero);
    if (numero === question.bonne) setScore((valeur) => valeur + 1);
  }

  function continuer() {
    setIndex((valeur) => valeur + 1);
    setChoix(null);
  }

  function recommencer() {
    setIndex(0);
    setChoix(null);
    setScore(0);
  }

  return (
    <section id="quiz-histoire" className="scroll-mt-6 rounded-3xl border border-filet bg-carte p-5 sm:p-7" aria-labelledby="quiz-histoire-titre">
      <p className="text-xs font-bold tracking-[.14em] text-ocre uppercase">Vérifie tes repères</p>
      <h2 id="quiz-histoire-titre" className="mt-1 font-serif text-2xl font-semibold sm:text-3xl">Quiz : Air France et son histoire</h2>
      {!fini ? (
        <div className="mt-5 flex flex-col gap-4" aria-live="polite">
          <div className="flex items-center justify-between gap-4 text-sm">
            <p className="font-semibold">Question {index + 1} sur {QUESTIONS.length}</p>
            <p className="text-doux">{score} bonne{score === 1 ? "" : "s"} réponse{score === 1 ? "" : "s"}</p>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-surligneur" role="progressbar" aria-label="Progression du quiz" aria-valuemin={0} aria-valuemax={QUESTIONS.length} aria-valuenow={index}>
            <div className="h-full rounded-full bg-bleu transition-[width]" style={{ width: `${(index / QUESTIONS.length) * 100}%` }} />
          </div>
          <h3 className="font-serif text-lg font-semibold">{question.question}</h3>
          <div className="grid gap-2">
            {question.choix.map((reponse, numero) => {
              const selectionnee = choix === numero;
              const bonne = choix !== null && numero === question.bonne;
              return (
                <button key={reponse} type="button" onClick={() => repondre(numero)} disabled={choix !== null} aria-pressed={selectionnee} className={`min-h-11 rounded-xl border px-4 py-3 text-left text-sm transition ${bonne ? "border-vert bg-vert/10 text-encre" : selectionnee ? "border-corail bg-corail/10 text-encre" : "border-filet bg-papier hover:border-bleu"}`}>
                  <span className="mr-2 font-bold text-bleu">{String.fromCharCode(65 + numero)}.</span>{reponse}
                  {bonne ? <span className="ml-2 font-semibold">✓</span> : selectionnee ? <span className="ml-2 font-semibold">✕</span> : null}
                </button>
              );
            })}
          </div>
          {choix !== null ? (
            <div className="rounded-xl bg-surligneur p-4" role="status">
              <p className="text-sm font-bold">{choix === question.bonne ? "Bien joué." : "À retenir."}</p>
              <p className="mt-1 text-sm leading-6 text-doux">{question.explication}</p>
              <button type="button" onClick={continuer} className="mt-3 min-h-10 rounded-full bg-bleu px-4 text-sm font-bold text-white">{index + 1 === QUESTIONS.length ? "Voir mon résultat" : "Question suivante"}</button>
            </div>
          ) : null}
        </div>
      ) : (
        <div className="mt-5 rounded-2xl bg-surligneur p-5" aria-live="polite">
          <p className="font-serif text-2xl font-bold">{score}/{QUESTIONS.length}</p>
          <p className="mt-1 text-sm leading-6 text-doux">{score === QUESTIONS.length ? "Excellent : tu maîtrises les grands repères." : score >= 4 ? "Bon résultat : relis les périodes où tu as hésité." : "Reprends la chronologie et les notions clés, puis retente le quiz."}</p>
          <button type="button" onClick={recommencer} className="mt-4 min-h-10 rounded-full border border-encre px-4 text-sm font-semibold">Recommencer</button>
        </div>
      )}
    </section>
  );
}
