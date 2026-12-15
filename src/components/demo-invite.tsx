"use client";

import Link from "next/link";
import { useState } from "react";

const ONGLETS = ["Carnet", "Résultats", "Programme", "Cours", "Anglais", "Profil"] as const;
type Onglet = (typeof ONGLETS)[number];

const CARTE = "rounded-xl border border-filet bg-carte p-4";
const ETIQUETTE = "text-xs font-semibold tracking-wide text-doux uppercase";

export function DemoInvite() {
  const [onglet, setOnglet] = useState<Onglet>("Carnet");
  return (
    <section className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wider text-vert uppercase">Aperçu sans compte</p>
          <h1 className="mt-1 font-serif text-3xl font-medium sm:text-4xl">Mode invité</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-doux">Explore les principaux écrans avec un exemple fictif. Tu peux changer d’onglet, sans inscription et sans enregistrer de données.</p>
        </div>
        <Link href="/inscription" className="min-h-11 self-start rounded-full bg-encre px-5 py-3 text-center text-sm font-semibold text-sur-encre">Créer mon compte</Link>
      </header>

      <div className="overflow-hidden rounded-2xl border border-filet bg-fond shadow-sm">
        <nav aria-label="Écrans de démonstration" className="flex gap-1 overflow-x-auto border-b border-filet bg-carte p-2">
          {ONGLETS.map((nom) => (
            <button key={nom} type="button" onClick={() => setOnglet(nom)} aria-current={onglet === nom ? "page" : undefined} className="min-h-10 shrink-0 rounded-full px-4 text-sm font-medium aria-[current=page]:bg-bleu aria-[current=page]:text-white hover:bg-surligneur aria-[current=page]:hover:bg-bleu">{nom}</button>
          ))}
        </nav>
        <div className="flex min-h-[25rem] flex-col gap-5 p-4 sm:p-6">
          {onglet === "Carnet" ? <Carnet /> : null}
          {onglet === "Résultats" ? <Resultats /> : null}
          {onglet === "Programme" ? <Programme /> : null}
          {onglet === "Cours" ? <Cours /> : null}
          {onglet === "Anglais" ? <Anglais /> : null}
          {onglet === "Profil" ? <Profil /> : null}
        </div>
      </div>
      <p className="text-center text-xs text-doux">Les scores, séances et profils affichés sont fictifs. Pour utiliser les fonctions et sauvegarder tes données, <Link href="/inscription" className="text-vert underline underline-offset-2">crée un compte gratuit</Link>.</p>
    </section>
  );
}

function Titre({ children, detail }: { children: React.ReactNode; detail: string }) {
  return <header><p className={ETIQUETTE}>{detail}</p><h2 className="mt-1 font-serif text-2xl font-medium">{children}</h2></header>;
}

function Carnet() {
  return <>
    <Titre detail="Ton espace de préparation">Bonjour Nicolas</Titre>
    <div className="grid gap-3 sm:grid-cols-3">
      <div className={`${CARTE} bg-jaune`}><p className={ETIQUETTE}>Prochaine étape</p><p className="mt-2 text-2xl font-semibold">PSY0</p><p className="text-sm text-doux">Dans 42 jours</p></div>
      <div className={`${CARTE} bg-bleu text-white`}><p className="text-xs font-semibold uppercase text-white/75">Séance du jour</p><p className="mt-2 font-serif text-xl">15 min · Matrices</p><p className="text-sm text-white/75">À faire aujourd’hui</p></div>
      <div className={CARTE}><p className={ETIQUETTE}>Temps d’entraînement</p><p className="mt-2 text-2xl font-semibold">8 h 25</p><p className="text-sm text-doux">Sur Pilotest</p></div>
    </div>
    <div className={`${CARTE} flex flex-col gap-3`}><h3 className="font-serif text-lg font-medium">Classement entre amis</h3><Ligne nom="Nico" score="PSY0 · 72 %" rang="1" /><Ligne nom="Camille" score="PSY0 · 68 %" rang="2" /><Ligne nom="Alex" score="PSY0 · 61 %" rang="3" /></div>
  </>;
}

function Ligne({ nom, score, rang }: { nom: string; score: string; rang: string }) {
  return <div className="flex items-center justify-between border-t border-filet pt-3 text-sm"><span><span className="mr-3 font-semibold text-vert">{rang}</span>{nom}</span><span className="text-doux">{score}</span></div>;
}

function Resultats() {
  const valeurs = [["Matrices", "78 %", "7"], ["Calcul mental", "64 %", "6"], ["Repérage", "86 %", "8"]];
  return <><Titre detail="Suivi Pilotest">Résultats</Titre><p className="text-sm text-doux">Une vue d’ensemble pour repérer tes points forts et suivre ta progression.</p><div className="grid gap-3 sm:grid-cols-3">{valeurs.map(([nom, score, niveau]) => <div key={nom} className={CARTE}><p className={ETIQUETTE}>{nom}</p><p className="mt-3 text-3xl font-semibold">{score}</p><p className="mt-1 text-sm text-doux">Stanine {niveau}</p><div className="mt-4 h-2 overflow-hidden rounded-full bg-surligneur"><div className="h-full rounded-full bg-vert" style={{ width: score }} /></div></div>)}</div><div className={CARTE}><p className={ETIQUETTE}>Indice global</p><p className="mt-2 text-2xl font-semibold">En progression ↗</p><p className="mt-1 text-sm text-doux">Importe tes exports Pilotest pour afficher tes propres résultats.</p></div></>;
}

function Programme() {
  const jours = [["Lundi", "Matrices · 15 min"], ["Mardi", "Repos"], ["Mercredi", "Calcul mental · 20 min"], ["Jeudi", "Anglais · 15 min"], ["Vendredi", "Repérage · 15 min"]];
  return <><Titre detail="Organisation">Programme de la semaine</Titre><p className="text-sm text-doux">Un planning adapté à ton rythme, que tu peux cocher au fil de ta préparation.</p><div className={`${CARTE} flex flex-col gap-3`}>{jours.map(([jour, activite]) => <div key={jour} className="flex items-center gap-3 border-b border-filet pb-3 last:border-0 last:pb-0"><span className="w-24 text-sm font-semibold">{jour}</span><span className="size-2 rounded-full bg-vert" /><span className="text-sm text-doux">{activite}</span></div>)}</div></>;
}

function Cours() {
  return <><Titre detail="Ressources de préparation">Cours & fiches</Titre><div className="grid gap-3 sm:grid-cols-2">{[["PSY0", "Méthode et préparation"], ["PSY1", "Logique et raisonnement"], ["PSY2", "Culture aéronautique"], ["Concours", "Repères et conseils"]].map(([niveau, titre]) => <div key={niveau} className={CARTE}><p className={ETIQUETTE}>{niveau}</p><p className="mt-2 font-serif text-lg font-medium">{titre}</p><p className="mt-1 text-sm text-doux">Fiches structurées et ressources sourcées</p></div>)}</div></>;
}

function Anglais() {
  return <><Titre detail="Progression personnalisée">Anglais</Titre><div className={CARTE}><p className={ETIQUETTE}>Objectif B2</p><div className="mt-3 flex items-end justify-between"><span className="font-serif text-3xl font-medium">B1</span><span className="text-sm text-doux">4 semaines de révision</span></div><div className="mt-4 h-2 overflow-hidden rounded-full bg-surligneur"><div className="h-full w-2/3 rounded-full bg-vert" /></div><p className="mt-3 text-sm text-doux">Vocabulaire, exercices et révisions espacées au même endroit.</p></div></>;
}

function Profil() {
  return <><Titre detail="Personnalisation">Ton profil</Titre><div className={`${CARTE} flex items-center gap-4`}><span className="flex size-14 items-center justify-center rounded-full bg-surligneur text-3xl">👨🏻‍✈️</span><div><p className="font-semibold">Nicolas</p><p className="text-sm text-doux">Candidat Cadets Air France</p></div></div><div className={CARTE}><p className="font-semibold">Réglages et suivi</p><p className="mt-1 text-sm text-doux">Avatar, pseudo entre amis, niveau de motivation et temps passé.</p></div></>;
}
