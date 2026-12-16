"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Logo, Message } from "@/components/ui";
import { IconeAnglais, IconeCarnet, IconeCours, IconeProfil, IconeProgramme, IconeResultats } from "@/components/icones-nav";
import { useGelNavigation } from "@/components/navigation";
import { CarnetHero } from "@/components/carnet-hero";
import { CopiloteFlottant } from "@/components/copilote";
import type { Teint } from "@/components/personnage-pilote";

const ONGLETS = [
  { nom: "Carnet", Icone: IconeCarnet },
  { nom: "Résultats", Icone: IconeResultats },
  { nom: "Programme", Icone: IconeProgramme },
  { nom: "Cours", Icone: IconeCours },
  { nom: "Anglais", Icone: IconeAnglais },
  { nom: "Profil", Icone: IconeProfil },
] as const;
type Onglet = (typeof ONGLETS)[number]["nom"];

const CARTE = "rounded-lg border border-filet bg-carte p-4 sm:p-5";
const ETIQUETTE = "text-xs font-semibold tracking-wide text-doux uppercase";
const EXERCICES = [
  { nom: "Matrices", niveau: 7.4, tendance: "+1,2", tentatives: 18, couleur: "bg-stanine-haut", historique: [4, 5, 5, 6, 6, 7, 7, 8] },
  { nom: "Calcul mental", niveau: 5.8, tendance: "+0,4", tentatives: 12, couleur: "bg-stanine-moyen", historique: [3, 4, 4, 5, 5, 6, 6, 6] },
  { nom: "Repérage spatial", niveau: 6.9, tendance: "stable", tentatives: 15, couleur: "bg-stanine-haut", historique: [5, 6, 6, 6, 7, 7, 6, 7] },
  { nom: "Attention partagée", niveau: 4.7, tendance: "−0,6", tentatives: 9, couleur: "bg-stanine-moyen", historique: [6, 6, 5, 5, 5, 4, 5, 4] },
  { nom: "Anglais", niveau: 6.2, tendance: "+0,8", tentatives: 10, couleur: "bg-stanine-haut", historique: [3, 4, 5, 5, 5, 6, 6, 7] },
];

export function DemoInvite() {
  const [onglet, setOnglet] = useState<Onglet>("Carnet");
  const [faites, setFaites] = useState<number[]>([0, 2]);
  const [sessionsAjoutees, setSessionsAjoutees] = useState(0);
  const [imports, setImports] = useState(68);
  const [periode, setPeriode] = useState("30 jours");
  const [categorieCours, setCategorieCours] = useState("Tout");
  const [decalageSemaine, setDecalageSemaine] = useState(0);
  const [exerciceOuvert, setExerciceOuvert] = useState<string | null>(null);
  const [ficheOuverte, setFicheOuverte] = useState<string | null>(null);
  const [quiz, setQuiz] = useState(false);
  const [vocabulaire, setVocabulaire] = useState(0);
  const [motRevele, setMotRevele] = useState(false);
  const [motivation, setMotivation] = useState(76);
  const [avatar, setAvatar] = useState("👨🏻‍✈️");
  const [ami, setAmi] = useState("");
  const [amisAjoutes, setAmisAjoutes] = useState<string[]>([]);
  const [importInfo, setImportInfo] = useState("");
  const [amiInfo, setAmiInfo] = useState("");

  const basculerSeance = (i: number) => setFaites((liste) => liste.includes(i) ? liste.filter((x) => x !== i) : [...liste, i]);
  const ajouterAmi = () => {
    const pseudo = ami.trim().replace(/^@/, "");
    if (!pseudo) return;
    setAmisAjoutes((a) => [...a, pseudo]);
    setAmi("");
    setAmiInfo(`@${pseudo} ajouté à ce classement fictif.`);
  };

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-6xl">
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-8 border-r border-filet px-5 py-8 md:flex">
        <div className="flex items-center gap-2.5 px-2"><Logo taille={28} /><span className="font-serif text-xl font-medium">MyCadet</span></div>
        <Navigation onglet={onglet} choisir={setOnglet} verticale />
        <div className="mt-auto flex flex-col gap-3 px-2 text-xs leading-5 text-doux"><span className="rounded-full bg-surligneur px-3 py-1 text-center font-semibold text-vert">MODE INVITÉ · EXEMPLE</span><p>Les actions de démonstration sont temporaires et ne touchent aucun vrai compte.</p></div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex min-h-14 items-center justify-between gap-3 border-b border-filet bg-fond/95 px-4 backdrop-blur md:hidden">
          <div className="flex items-center gap-2"><Logo taille={24} /><span className="font-serif text-lg font-medium">MyCadet</span></div>
          <span className="rounded-full bg-surligneur px-3 py-1 text-[11px] font-semibold text-vert">MODE INVITÉ</span>
        </header>
        <main className="flex flex-1 flex-col gap-6 px-4 pt-5 pb-28 sm:px-7 md:gap-8 md:px-12 md:py-10">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs leading-5 text-doux">Tu explores MyCadet avec un compte fictif. Tes essais restent dans cette page.</p>
            <Link href="/inscription" className="min-h-10 shrink-0 rounded-full bg-bleu px-4 py-2.5 text-center text-xs font-bold text-white hover:brightness-95 sm:px-5 sm:text-sm">Créer mon compte</Link>
          </div>
          {onglet === "Carnet" ? <Carnet allerA={setOnglet} faites={faites} basculer={basculerSeance} avatar={avatar} /> : null}
          {onglet === "Résultats" ? <Resultats periode={periode} setPeriode={setPeriode} imports={imports} simulerImport={() => { setImports((n) => n + 7); setImportInfo("Import fictif terminé : 7 tentatives ajoutées à l’aperçu."); }} info={importInfo} exerciceOuvert={exerciceOuvert} ouvrirExercice={setExerciceOuvert} /> : null}
          {onglet === "Programme" ? <Programme faites={faites} basculer={basculerSeance} ajouter={() => setSessionsAjoutees((n) => n + 1)} sessionsAjoutees={sessionsAjoutees} decalage={decalageSemaine} setDecalage={setDecalageSemaine} /> : null}
          {onglet === "Cours" ? <Cours quiz={quiz} setQuiz={setQuiz} ficheOuverte={ficheOuverte} ouvrirFiche={setFicheOuverte} categorie={categorieCours} setCategorie={setCategorieCours} /> : null}
          {onglet === "Anglais" ? <Anglais vocabulaire={vocabulaire} setVocabulaire={setVocabulaire} motRevele={motRevele} setMotRevele={setMotRevele} /> : null}
          {onglet === "Profil" ? <Profil motivation={motivation} setMotivation={setMotivation} avatar={avatar} setAvatar={setAvatar} ami={ami} setAmi={setAmi} amisAjoutes={amisAjoutes} ajouterAmi={ajouterAmi} info={amiInfo} /> : null}
          <p className="mt-1 text-center text-[11px] leading-5 text-doux">Données fictives · aucune action n’est enregistrée sur ton compte. <Link href="/inscription" className="text-vert underline underline-offset-2">Créer mon compte gratuit</Link></p>
        </main>
      </div>
      <Navigation onglet={onglet} choisir={setOnglet} />
      <CopiloteFlottant ia={false} demo />
    </div>
  );
}

function avatarVersPersonnage(avatar: string): { pilote: "femme" | "homme"; teint: Teint } {
  const teint: Teint = avatar.includes("🏿") ? "fonce" : avatar.includes("🏽") ? "moyen" : avatar.includes("🏻") ? "clair" : "defaut";
  return { pilote: avatar.startsWith("👩") ? "femme" : "homme", teint };
}

function Navigation({ onglet, choisir, verticale = false }: { onglet: Onglet; choisir: (x: Onglet) => void; verticale?: boolean }) {
  const navigationRef = useRef<HTMLElement>(null);
  const listeRef = useRef<HTMLUListElement>(null);
  const indicateur = useGelNavigation(verticale ? navigationRef : listeRef, onglet);

  if (verticale) {
    return (
      <nav ref={navigationRef} aria-label="Navigation principale" className="navigation-laterale">
        <span ref={indicateur} aria-hidden="true" className="navigation__gel" />
        {ONGLETS.map(({ nom, Icone }) => (
          <button key={nom} type="button" onClick={() => choisir(nom)} aria-current={onglet === nom ? "page" : undefined} data-navigation-key={nom} className="navigation-laterale__lien gap-3 rounded-full px-4 py-2 text-left text-sm">
            <Icone taille={20} />{nom}
          </button>
        ))}
      </nav>
    );
  }

  return (
    <nav aria-label="Navigation principale" className="navigation-bas fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+0.125rem)] z-20 mx-auto w-[calc(100%-1.25rem)] max-w-[34rem] md:hidden">
      <ul ref={listeRef} className="navigation-bas__liste grid grid-cols-6">
        <li aria-hidden="true" className="navigation-bas__gel-slot"><span ref={indicateur} className="navigation__gel" /></li>
        {ONGLETS.map(({ nom, Icone }) => (
          <li key={nom}>
            <button type="button" onClick={() => choisir(nom)} aria-current={onglet === nom ? "page" : undefined} data-navigation-key={nom} className="navigation-bas__lien flex min-h-[4.25rem] w-full flex-col items-center justify-center gap-1 text-[9px] font-semibold sm:text-[10px]">
              <Icone taille={22} />
              <span className="navigation-bas__libelle">{nom}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Titre({ titre, sousTitre }: { titre: string; sousTitre: string }) {
  return <header className="flex flex-col gap-1"><h1 className="font-serif text-3xl font-medium leading-tight sm:text-4xl">{titre}</h1><p className="text-sm text-doux">{sousTitre}</p></header>;
}

function Carte({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`${CARTE} ${className}`}>{children}</section>;
}

function Indice({ valeur }: { valeur: number }) {
  return <span className="inline-flex gap-1" aria-label={`Stanine ${valeur}`}>{Array.from({ length: 9 }, (_, i) => <span key={i} className={`h-3 w-2 rounded-sm ${i < valeur ? (i < 3 ? "bg-stanine-bas" : i < 6 ? "bg-stanine-moyen" : "bg-stanine-haut") : "bg-filet"}`} />)}<span className="ml-1 font-mono text-sm font-semibold">{valeur.toFixed(1)}</span></span>;
}

function Metric({ label, value, sub }: { label: string; value: string; sub: string }) {
  return <div className="flex flex-col gap-1 rounded-lg border border-filet bg-carte p-4"><span className="text-xs text-doux">{label}</span><span className="font-mono text-2xl font-semibold">{value}</span><span className="text-xs text-doux">{sub}</span></div>;
}

function AmiLigne({ rang, pseudo, score, favori, moi = false }: { rang: string; pseudo: string; score: string; favori: string; moi?: boolean }) {
  return <div className="grid grid-cols-[2rem_1fr_auto] items-center gap-2 border-t border-filet py-3 text-sm first:border-0"><span className="font-semibold text-vert">{rang}</span><span className="min-w-0"><span className="block truncate font-medium">{pseudo}{moi ? " · toi" : ""}</span><span className="text-xs text-doux">Fétiche : {favori}</span></span><span className="text-right text-xs text-doux">{score}</span></div>;
}

function Carnet({ allerA, faites, basculer, avatar }: { allerA: (x: Onglet) => void; faites: number[]; basculer: (i: number) => void; avatar: string }) {
  return <>
    <CarnetHero
      titre={<h1 className="font-serif text-3xl font-medium sm:text-4xl">Bonjour Nicolas</h1>}
      bulle={<p>{faites.includes(0) ? "Séance du jour cochée, bravo ! Tu peux souffler ou lire une fiche de cours." : "Aujourd'hui, 15 minutes de Matrices sur Pilotest. On décolle ?"}</p>}
      {...avatarVersPersonnage(avatar)}
      lienCopilote={null}
      pose={faites.includes(0) ? "bravo" : "pointe"}
    />
    <Carte className="flex flex-col gap-3 border-0 bg-jaune sm:flex-row sm:items-center sm:justify-between"><div><p className="text-xs font-bold tracking-wide uppercase">Prochaine étape · PSY0</p><p className="mt-1 font-serif text-3xl font-semibold">Dans 42 jours</p><p className="mt-1 text-sm text-encre/70">Session visée : 26 janvier 2027</p></div><div className="flex size-16 items-center justify-center rounded-full border-4 border-encre/15 text-xl font-bold">42</div></Carte>
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4"><Metric label="Tentatives Pilotest" value="68" sub="12 ce mois-ci" /><Metric label="Temps entraîné" value="8 h 25" sub="estimation Pilotest" /><Metric label="Niveau moyen" value="6,2 / 9" sub="sur 5 aptitudes" /><Metric label="Cette semaine" value={`${faites.length}/4`} sub="séances effectuées" /></div>
    <Carte className="flex flex-col gap-4 border-0 bg-bleu text-white"><div><p className="text-xs font-bold tracking-wide text-white/75 uppercase">Séance du jour</p><h2 className="mt-1 font-serif text-2xl">Matrices · 15 minutes</h2><p className="mt-1 text-sm text-white/80">Consolide ton raisonnement logique avec deux séries ciblées.</p></div><button type="button" onClick={() => basculer(0)} className="min-h-11 self-start rounded-full bg-white px-5 py-2 text-sm font-bold text-encre">{faites.includes(0) ? "Annuler la séance" : "Marquer comme faite"}</button></Carte>
    <div className="grid gap-4 lg:grid-cols-2"><Carte><div className="flex items-baseline justify-between"><h2 className="font-serif text-xl font-medium">Progression récente</h2><button onClick={() => allerA("Résultats")} className="text-sm text-vert underline">Voir les résultats</button></div><div className="mt-5 flex h-28 items-end justify-between gap-2 border-b border-filet px-2">{[42, 48, 47, 57, 61, 58, 69, 76].map((x, i) => <div key={i} className="w-full rounded-t bg-bleu/75" style={{ height: `${x}%` }} />)}</div><p className="mt-2 text-xs text-doux">Indice de préparation · 8 dernières semaines</p></Carte><Carte><div className="flex items-baseline justify-between"><h2 className="font-serif text-xl font-medium">Classement entre amis</h2><button onClick={() => allerA("Profil")} className="text-sm text-vert underline">Gérer</button></div><div className="mt-3"><AmiLigne rang="1" pseudo="@nico_rocher" score="PSY0 · 72 %" favori="Matrices" moi /><AmiLigne rang="2" pseudo="@camille_b" score="PSY0 · 68 %" favori="Anglais" /><AmiLigne rang="3" pseudo="@alex_pilote" score="PSY1 · 61 %" favori="Repérage" /></div></Carte></div>
    <Carte><h2 className="font-serif text-xl font-medium">À travailler en priorité</h2><div className="mt-3 grid gap-2 sm:grid-cols-3">{EXERCICES.slice(1, 4).map((e) => <button key={e.nom} onClick={() => allerA("Résultats")} className="flex items-center justify-between gap-3 rounded-md bg-fond p-3 text-left hover:bg-surligneur"><span className="text-sm">{e.nom}</span><Indice valeur={Math.round(e.niveau)} /></button>)}</div></Carte>
  </>;
}

function Resultats({ periode, setPeriode, imports, simulerImport, info, exerciceOuvert, ouvrirExercice }: { periode: string; setPeriode: (x: string) => void; imports: number; simulerImport: () => void; info: string; exerciceOuvert: string | null; ouvrirExercice: (x: string | null) => void }) {
  return <>
    <Titre titre="Résultats Pilotest" sousTitre={`${imports} tentatives · du 4 novembre au 14 décembre 2026. Scores fictifs pour cet aperçu.`} />
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4"><Metric label="Tentatives" value={String(imports)} sub="7 ce mois-ci" /><Metric label="Épreuves mesurées" value="5 / 8" sub="au moins 5 tentatives" /><Metric label="Semaines actives" value="7 / 8" sub="sur les 8 dernières" /><Metric label="Dernière tentative" value="14 déc." sub="Matrices · stanine 8" /></div>
    <Carte><div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="font-serif text-2xl font-medium">Évolution de tes scores</h2><p className="mt-1 text-sm text-doux">Progression par aptitude, à partir de tes dernières tentatives.</p></div><div className="flex rounded-full bg-fond p-1">{["7 jours", "30 jours", "3 mois"].map((p) => <button key={p} onClick={() => setPeriode(p)} aria-pressed={periode === p} className="rounded-full px-3 py-1.5 text-xs aria-pressed:bg-carte aria-pressed:shadow-sm">{p}</button>)}</div></div><div className="mt-6 grid h-48 grid-cols-8 items-end gap-2 border-b border-filet px-1">{[32, 38, 35, 50, 56, 53, 65, 77].map((h, i) => <div key={i} className="relative flex h-full items-end"><div className="w-full rounded-t bg-bleu/80" style={{ height: `${Math.min(96, h + (periode === "3 mois" ? 8 : periode === "7 jours" ? -5 : 0))}%` }} /></div>)}</div><div className="mt-2 flex justify-between text-[11px] text-doux"><span>4 nov.</span><span>18 nov.</span><span>2 déc.</span><span>14 déc.</span></div></Carte>
    <div className="flex flex-col gap-3"><div><h2 className="font-serif text-2xl font-medium">Par épreuve</h2><p className="text-sm text-doux">Médiane des 5 dernières Stanines · tendance versus les précédentes.</p></div><ul className="divide-y divide-filet border-y border-filet">{EXERCICES.map((e) => <li key={e.nom}><button onClick={() => ouvrirExercice(exerciceOuvert === e.nom ? null : e.nom)} aria-expanded={exerciceOuvert === e.nom} className="flex min-h-16 w-full flex-wrap items-center justify-between gap-3 py-3 text-left"><span><span className="block font-medium">{e.nom}</span><span className="text-xs text-doux">{e.tentatives} tentatives · tendance {e.tendance}</span></span><Indice valeur={Math.round(e.niveau)} /></button>{exerciceOuvert === e.nom ? <div className="pb-4"><p className="mb-2 text-xs text-doux">Historique des 8 dernières tentatives</p><div className="flex h-16 items-end gap-2">{e.historique.map((h, i) => <div key={i} className={`w-7 rounded-t ${e.couleur}`} style={{ height: `${h * 11}%` }} title={`Stanine ${h}`} />)}</div><p className="mt-2 text-xs text-doux">Médiane : {e.niveau.toFixed(1)} · Meilleure : {Math.max(...e.historique)}</p></div> : null}</li>)}</ul></div>
    <Carte className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="font-serif text-xl font-medium">Importer un export Pilotest</h2><p className="text-sm text-doux">Dans un vrai compte, l’import met à jour les graphiques et ton programme.</p></div><button onClick={simulerImport} className="min-h-11 rounded-full border border-encre px-5 text-sm font-semibold hover:bg-surligneur">Simuler un import</button></Carte>
    {info ? <Message>{info}</Message> : null}
  </>;
}

const SEANCES = [
  { jour: 0, titre: "Matrices · série 4", minutes: 15, type: "Logique" },
  { jour: 1, titre: "Calcul mental · vitesse", minutes: 20, type: "Calcul" },
  { jour: 2, titre: "Anglais · compréhension", minutes: 15, type: "Anglais" },
  { jour: 4, titre: "Repérage spatial", minutes: 15, type: "Spatial" },
];

function Programme({ faites, basculer, ajouter, sessionsAjoutees, decalage, setDecalage }: { faites: number[]; basculer: (i: number) => void; ajouter: () => void; sessionsAjoutees: number; decalage: number; setDecalage: (x: number) => void }) {
  const seances = [...SEANCES, ...Array.from({ length: sessionsAjoutees }, () => ({ jour: 5, titre: "Séance ajoutée · Matrices", minutes: 15, type: "Logique" }))];
  const debut = new Date(Date.UTC(2026, 11, 14 + decalage * 7));
  const fin = new Date(Date.UTC(2026, 11, 20 + decalage * 7));
  const formaterJour = (d: Date) => new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", timeZone: "UTC" }).format(d);
  const formaterDate = (d: Date) => new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", timeZone: "UTC" }).format(d);
  return <>
    <Titre titre="Programme de la semaine" sousTitre={`Semaine du ${formaterDate(debut)} au ${formaterDate(fin)} · ${faites.length} séance${faites.length > 1 ? "s" : ""} faite${faites.length > 1 ? "s" : ""} sur ${seances.length}`} />
    <Carte className="flex flex-col gap-2"><p className={ETIQUETTE}>Ton rythme</p><p className="font-serif text-xl font-medium">4 séances · environ 15 min chacune</p><p className="text-sm text-doux">Des suggestions, pas des obligations : fais les séances dans l’ordre que tu veux.</p><div className="mt-3 flex gap-1">{Array.from({ length: seances.length }, (_, i) => <span key={i} className={`h-2 flex-1 rounded-full ${faites.includes(i) ? "bg-vert" : "bg-filet"}`} />)}</div></Carte>
    <section className="flex flex-col gap-3"><div className="flex items-end justify-between"><div><h2 className="font-serif text-2xl font-medium">Tes séances</h2><p className="text-sm text-doux">Planning hebdomadaire · vues fictives</p></div><div className="flex gap-2"><button aria-label="Semaine précédente" onClick={() => setDecalage(decalage - 1)} className="size-10 rounded-full border border-filet">‹</button><button aria-label="Semaine suivante" onClick={() => setDecalage(decalage + 1)} className="size-10 rounded-full border border-filet">›</button></div></div><div className="grid grid-cols-7 gap-1">{Array.from({ length: 7 }, (_, i) => <div key={i} className={`rounded-lg py-2 text-center ${i === 1 && decalage === 0 ? "bg-bleu text-white" : "bg-carte"}`}><p className="text-[10px] uppercase opacity-70">{formaterJour(new Date(Date.UTC(debut.getUTCFullYear(), debut.getUTCMonth(), debut.getUTCDate() + i))).slice(0, 3)}</p><p className="mt-1 text-sm font-semibold">{new Date(Date.UTC(debut.getUTCFullYear(), debut.getUTCMonth(), debut.getUTCDate() + i)).getUTCDate()}</p></div>)}</div><div className="flex flex-col divide-y divide-filet rounded-lg border border-filet bg-carte">{seances.map((s, i) => { const date = new Date(Date.UTC(debut.getUTCFullYear(), debut.getUTCMonth(), debut.getUTCDate() + s.jour)); return <div key={`${s.jour}-${i}`} className="flex items-center gap-3 p-4"><button type="button" onClick={() => basculer(i)} aria-pressed={faites.includes(i)} aria-label={faites.includes(i) ? "Marquer comme à faire" : "Marquer comme faite"} className={`flex size-6 shrink-0 items-center justify-center rounded-full border ${faites.includes(i) ? "border-vert bg-vert text-white" : "border-filet"}`}>{faites.includes(i) ? "✓" : ""}</button><div className="min-w-0 flex-1"><p className="text-xs font-semibold text-doux">{formaterJour(date)} · {s.type}</p><p className={`mt-0.5 truncate font-medium ${faites.includes(i) ? "text-doux line-through" : ""}`}>{s.titre}</p></div><span className="shrink-0 rounded-full bg-fond px-3 py-1 text-xs">{s.minutes} min</span></div>; })}</div><button onClick={ajouter} className="min-h-11 self-start rounded-full border border-encre px-5 text-sm font-semibold hover:bg-surligneur">+ Ajouter une séance</button></section>
    <Carte><h2 className="font-serif text-xl font-medium">Comment ce programme est construit</h2><p className="mt-2 text-sm leading-6 text-doux">Il met davantage l’accent sur les épreuves où tes résultats sont plus bas ou en baisse, tout en alternant les aptitudes. Les séances cochées servent à suivre ton rythme.</p></Carte>
  </>;
}

const FICHES = [
  { categorie: "PSY0", titre: "Se préparer aux tests psychotechniques", texte: "Comprendre le format et organiser ses entraînements." },
  { categorie: "PSY0", titre: "Attention et concentration", texte: "Repères concrets pour rester régulier pendant les séries." },
  { categorie: "PSY1", titre: "Logique et raisonnement", texte: "Méthodes pour aborder les problèmes et les suites logiques." },
  { categorie: "PSY2", titre: "Connaissances aéronautiques", texte: "Notions fondamentales sur le vol, les instruments et la météo." },
  { categorie: "Aéronautique", titre: "Les bases de l’atmosphère", texte: "ISA, pression, température et altitude-densité." },
  { categorie: "Aéronautique", titre: "Calage altimétrique : QNH et QFE", texte: "Les différences et leurs usages en vol." },
];

function Cours({ quiz, setQuiz, ficheOuverte, ouvrirFiche, categorie, setCategorie }: { quiz: boolean; setQuiz: (x: boolean) => void; ficheOuverte: string | null; ouvrirFiche: (x: string | null) => void; categorie: string; setCategorie: (x: string) => void }) {
  if (quiz) return <QuizDemo terminer={() => setQuiz(false)} />;
  return <>
    <Titre titre="Cours" sousTitre="Fiches sourcées et exercices pour chaque étape de la sélection." />
    <Carte className="flex flex-col gap-3 bg-bleu text-white sm:flex-row sm:items-center sm:justify-between"><div><p className="text-xs font-bold tracking-wide text-white/70 uppercase">Quiz culture aéronautique</p><h2 className="mt-1 font-serif text-2xl">Teste tes connaissances</h2><p className="mt-1 text-sm text-white/80">2 questions · correction immédiate · fiche source</p></div><button onClick={() => setQuiz(true)} className="min-h-11 self-start rounded-full bg-white px-5 text-sm font-bold text-encre">Commencer le quiz</button></Carte>
    <div className="flex flex-wrap gap-2">{["Tout", "PSY0", "PSY1", "PSY2", "Aéronautique"].map((x) => <button key={x} onClick={() => setCategorie(x)} aria-pressed={categorie === x} className={`rounded-full border px-4 py-2 text-sm aria-pressed:border-bleu aria-pressed:bg-bleu aria-pressed:text-white ${categorie === x ? "border-bleu bg-bleu text-white" : "border-filet hover:bg-surligneur"}`}>{x}</button>)}</div>
    <div className="grid gap-3 sm:grid-cols-2">{FICHES.filter((f) => categorie === "Tout" || f.categorie === categorie).map((f) => <Carte key={f.titre} className="flex flex-col gap-2"><p className={ETIQUETTE}>{f.categorie}</p><button className="text-left font-serif text-lg font-medium hover:text-vert" onClick={() => ouvrirFiche(ficheOuverte === f.titre ? null : f.titre)}>{f.titre}</button><p className="text-sm leading-5 text-doux">{f.texte}</p>{ficheOuverte === f.titre ? <div className="mt-2 border-t border-filet pt-3 text-sm leading-6"><p>Cette fiche rassemble les notions à connaître, les repères utiles pour les épreuves et les références pour approfondir.</p><p className="mt-2 text-xs text-doux">Fiabilité N2 · fiche exemple · 4 min de lecture</p></div> : null}<button onClick={() => ouvrirFiche(ficheOuverte === f.titre ? null : f.titre)} className="mt-auto self-start pt-1 text-sm font-semibold text-vert">{ficheOuverte === f.titre ? "Réduire" : "Lire la fiche →"}</button></Carte>)}</div>
  </>;
}

const QUESTIONS = [
  { q: "À quelle altitude se situe approximativement la tropopause dans l’atmosphère ISA ?", options: ["5 000 ft", "18 000 ft", "36 000 ft", "55 000 ft"], answer: 2, explanation: "Dans l’atmosphère standard ISA, la tropopause se situe autour de 36 000 ft (environ 11 km)." },
  { q: "Quel instrument utilise le calage QNH pour indiquer l’altitude ?", options: ["L’altimètre", "Le variomètre", "Le compas", "L’horizon artificiel"], answer: 0, explanation: "Réglé sur le QNH, l’altimètre indique l’altitude par rapport au niveau moyen de la mer." },
];

function QuizDemo({ terminer }: { terminer: () => void }) {
  const [index, setIndex] = useState(0);
  const [choix, setChoix] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const q = QUESTIONS[index];
  if (!q) return <><Titre titre="Quiz terminé" sousTitre={`Résultat fictif : ${score} bonne${score > 1 ? "s" : ""} réponse${score > 1 ? "s" : ""} sur ${QUESTIONS.length}.`} /><Carte><h2 className="font-serif text-2xl">Bien joué !</h2><p className="mt-2 text-sm text-doux">Dans un compte réel, tes réponses alimentent ton suivi de culture aéronautique.</p></Carte><button onClick={terminer} className="min-h-11 self-start rounded-full border border-encre px-5 text-sm font-semibold">Retour aux cours</button></>;
  return <><button onClick={terminer} className="self-start text-sm text-doux underline">← Retour aux cours</button><Titre titre="Quiz de culture aéronautique" sousTitre={`Question ${index + 1} sur ${QUESTIONS.length}`} /><div className="h-2 rounded-full bg-fond"><div className="h-2 rounded-full bg-bleu" style={{ width: `${((index + 1) / QUESTIONS.length) * 100}%` }} /></div><h2 className="font-serif text-2xl leading-tight">{q.q}</h2><div className="flex flex-col gap-2">{q.options.map((o, i) => <button key={o} onClick={() => { if (choix !== null) return; setChoix(i); if (i === q.answer) setScore((n) => n + 1); }} className={`flex min-h-12 items-center justify-between rounded-lg border px-4 py-3 text-left ${choix === null ? "border-filet bg-carte hover:border-encre" : i === q.answer ? "border-vert bg-surligneur" : i === choix ? "border-erreur" : "border-filet bg-carte"}`}>{o}{choix !== null && i === q.answer ? <span className="text-sm font-semibold text-vert">Bonne réponse</span> : null}</button>)}</div>{choix !== null ? <Carte className="flex flex-col gap-3"><p className="text-sm leading-6"><strong>{choix === q.answer ? "Exact. " : "Pas tout à fait. "}</strong>{q.explanation}</p><button onClick={() => { setIndex((n) => n + 1); setChoix(null); }} className="min-h-11 self-start rounded-full bg-bleu px-5 text-sm font-bold text-white">{index + 1 === QUESTIONS.length ? "Voir mon score" : "Question suivante"}</button></Carte> : null}</>;
}

const CARTES_MOTS = [{ anglais: "Runway", francais: "Piste" }, { anglais: "Altitude", francais: "Altitude" }, { anglais: "Crosswind", francais: "Vent de travers" }];

function Anglais({ vocabulaire, setVocabulaire, motRevele, setMotRevele }: { vocabulaire: number; setVocabulaire: (x: number) => void; motRevele: boolean; setMotRevele: (x: boolean) => void }) {
  const mot = CARTES_MOTS[vocabulaire % CARTES_MOTS.length];
  return <>
    <Titre titre="Anglais" sousTitre="Depuis l’offre Cadets 2026, l’anglais du PSY0 est évalué par le Burlington VTest General English : environ 50 minutes d’écoute, de lecture et d’oral avec réponses enregistrées." />
    <Carte className="flex flex-col gap-4"><div className="flex flex-wrap items-end justify-between gap-2"><div><h2 className="font-serif text-xl font-semibold">Ma progression en anglais</h2><p className="mt-1 text-sm text-doux">Niveau actuel estimé : B1 · Objectif B2</p></div><span className="text-sm font-semibold">3 semaines régulières</span></div><div className="relative h-12 overflow-hidden rounded-full bg-fond"><div className="absolute inset-y-0 left-0 rounded-full bg-bleu/20" style={{ width: "68%" }} /><span className="absolute inset-y-0 left-[68%] w-0.5 bg-bleu" /><span className="absolute inset-y-0 left-3 flex items-center font-mono text-sm font-semibold">B1</span><span className="absolute inset-y-0 right-3 flex items-center text-xs text-doux">B2 · objectif</span></div><p className="text-xs text-doux">Progression fictive vers ton objectif à partir d’un test de niveau.</p></Carte>
    <div className="grid gap-3 sm:grid-cols-2"><button onClick={() => setMotRevele(!motRevele)} className={`${CARTE} min-h-48 text-left hover:border-bleu`}><p className={ETIQUETTE}>Vocabulaire aéronautique · carte {vocabulaire + 1}/48</p><p className="mt-6 font-serif text-3xl font-medium">{motRevele ? mot.francais : mot.anglais}</p><p className="mt-5 text-sm text-doux">{motRevele ? "Appuie pour revoir le mot anglais" : "Appuie pour révéler la traduction"}</p></button><Carte className="flex flex-col gap-2"><p className={ETIQUETTE}>Session du jour</p><h2 className="font-serif text-xl font-medium">Révisions espacées</h2><p className="text-sm leading-5 text-doux">8 mots à revoir · 5 minutes</p><div className="mt-2 flex gap-1">{Array.from({ length: 8 }, (_, i) => <span key={i} className={`h-2 flex-1 rounded-full ${i < (vocabulaire % 8) ? "bg-vert" : "bg-filet"}`} />)}</div><button onClick={() => { setVocabulaire(vocabulaire + 1); setMotRevele(false); }} className="mt-auto min-h-11 self-start rounded-full bg-bleu px-5 text-sm font-bold text-white">{vocabulaire ? "Mot suivant" : "Commencer la session"}</button></Carte></div>
    <div className="grid gap-3 sm:grid-cols-3">{[["Test de niveau", "24 questions · environ 10 min"], ["Compréhension orale", "Annonces et témoignages"], ["Expression orale", "Mises en situation"]].map(([titre, detail]) => <Carte key={titre}><h3 className="font-serif text-lg font-medium">{titre}</h3><p className="mt-1 text-sm text-doux">{detail}</p><span className="mt-3 inline-block text-xs font-semibold text-vert">Aperçu de la fonction →</span></Carte>)}</div>
  </>;
}

function Profil({ motivation, setMotivation, avatar, setAvatar, ami, setAmi, amisAjoutes, ajouterAmi, info }: { motivation: number; setMotivation: (x: number) => void; avatar: string; setAvatar: (x: string) => void; ami: string; setAmi: (x: string) => void; amisAjoutes: string[]; ajouterAmi: () => void; info: string }) {
  const amis = [["1", "@camille_b", "PSY0 · 68 %", "Anglais"], ["2", "@nico_rocher", "PSY0 · 72 %", "Matrices"], ["3", "@alex_pilote", "PSY1 · 61 %", "Repérage spatial"], ...amisAjoutes.map((x, i) => [String(i + 4), `@${x}`, "PSY0 · 54 %", "Calcul mental"])];
  return <>
    <Titre titre="Mon profil" sousTitre="Personnalise ton espace et retrouve tes informations." />
    <Carte className="flex items-center gap-4"><span className="flex size-20 items-center justify-center rounded-full bg-surligneur text-5xl">{avatar}</span><div><h2 className="font-serif text-2xl font-medium">Nicolas</h2><p className="text-sm text-doux">Candidat Cadets Air France · @nico_rocher</p><button className="mt-2 text-sm text-vert underline">Modifier mon profil</button></div></Carte>
    <Carte><h2 className="font-serif text-xl font-medium">Choisir mon avatar pilote</h2><div className="mt-3 flex flex-wrap gap-2">{["👨🏻‍✈️", "👩🏻‍✈️", "👨🏿‍✈️", "👩🏿‍✈️", "👨🏽‍✈️", "👩🏽‍✈️"].map((x) => <button key={x} onClick={() => setAvatar(x)} aria-pressed={avatar === x} className="size-14 rounded-full border border-filet bg-fond text-3xl aria-pressed:border-bleu aria-pressed:ring-2 aria-pressed:ring-bleu">{x}</button>)}</div><p className="mt-2 text-xs text-doux">Les emojis sont affichés selon le rendu de ton appareil.</p></Carte>
    <Carte><div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="font-serif text-xl font-medium">Mon niveau de motivation</h2><p className="mt-1 text-sm text-doux">Autoévaluation personnelle, sans effet sur ton programme.</p></div><output className="font-mono text-2xl font-semibold">{motivation}%</output></div><input aria-label="Niveau de motivation fictif" type="range" min="0" max="100" value={motivation} onChange={(e) => setMotivation(Number(e.target.value))} className="mt-4 w-full accent-[var(--bleu)]" /><div className="flex justify-between text-xs text-doux"><span>0 %</span><span>100 %</span></div></Carte>
    <Carte><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-serif text-xl font-medium">Mes amis</h2><p className="mt-1 text-sm text-doux">Comparez vos niveaux et découvrez leur exercice fétiche.</p></div><span className="rounded-full bg-fond px-3 py-1 text-xs">{3 + amisAjoutes.length} amis</span></div><form onSubmit={(e) => { e.preventDefault(); ajouterAmi(); }} className="mt-4 flex gap-2"><input value={ami} onChange={(e) => setAmi(e.target.value)} placeholder="Ajouter par pseudo" aria-label="Pseudo de l’ami fictif" className="min-h-11 min-w-0 flex-1 rounded-full border border-filet bg-fond px-4 text-sm outline-none focus:border-bleu" /><button className="min-h-11 rounded-full border border-encre px-4 text-sm font-semibold">Ajouter</button></form>{info ? <p className="mt-2 text-xs text-vert" role="status">{info}</p> : null}<div className="mt-2">{amis.map(([rang, pseudo, score, exercice]) => <AmiLigne key={pseudo} rang={rang} pseudo={pseudo} score={score} favori={exercice} />)}</div></Carte>
    <Carte><div className="flex items-center justify-between"><div><h2 className="font-serif text-xl font-medium">Temps passé sur Pilotest</h2><p className="text-sm text-doux">Estimation d’après tes résultats importés</p></div><span className="font-serif text-2xl font-semibold">8 h 25</span></div></Carte>
  </>;
}
