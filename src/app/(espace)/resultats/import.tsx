"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Bouton, Message } from "@/components/ui";
import { signalerImportEnregistre } from "@/components/rappel-import";
import { traiterImport, type EtatImport } from "./actions";

const jour = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });

function Ligne({ nom, valeur, accent }: { nom: string; valeur: number | string; accent?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-filet py-2">
      <dt className="text-sm">{nom}</dt>
      <dd className={`font-mono text-base ${accent ? "font-semibold text-vert" : ""}`}>{valeur}</dd>
    </div>
  );
}

type Lecture = { mode: "apercu" | "importer"; debut: number; valeur: number };

function BarreLecture({ lecture }: { lecture: Lecture }) {
  const etapes = lecture.mode === "apercu"
    ? ["Ouverture de ton export", "Lecture des tentatives", "Vérification de l’historique", "Préparation de l’aperçu"]
    : ["Lecture des tentatives", "Contrôle des doublons", "Enregistrement des résultats", "Mise à jour de ton dossier"];
  const etape = lecture.valeur >= 100 ? "C’est prêt" : etapes[Math.min(etapes.length - 1, Math.floor(lecture.valeur / 25))];

  return (
    <section className="relative isolate overflow-hidden rounded-xl bg-bleu p-4 text-white shadow-lg shadow-bleu/15 sm:p-5" aria-label="Lecture de l’export Pilotest">
      <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-16 -z-10 size-44 rounded-full bg-jaune/20 blur-2xl" />
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/10">
          <svg viewBox="0 0 24 24" className="size-5 animate-pulse motion-reduce:animate-none" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z"/></svg>
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[0.68rem] font-bold tracking-[.16em] text-white/70 uppercase">MyCadet · analyse en cours</p>
          <h3 className="mt-1 font-serif text-lg font-semibold">Je passe tes résultats au peigne fin</h3>
          <p className="mt-1 text-sm text-white/80" role="status" aria-live="polite">{etape}…</p>
        </div>
        <span className="font-mono text-sm font-bold tabular-nums">{Math.round(lecture.valeur)}%</span>
      </div>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/15" role="progressbar" aria-label="Avancement de la lecture des résultats" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(lecture.valeur)}>
        <div className="h-full rounded-full bg-gradient-to-r from-jaune via-vert to-white shadow-[0_0_14px_rgba(255,255,255,.45)] transition-[width] duration-150 ease-out motion-reduce:transition-none" style={{ width: `${lecture.valeur}%` }} />
      </div>
      <div className="mt-2 flex items-center justify-between text-[0.68rem] text-white/65"><span>Fichier Pilotest</span><span>Ton dossier MyCadet</span></div>
    </section>
  );
}

export function ImportPilotest() {
  const router = useRouter();
  const [etat, envoyer, enCours] = useActionState<EtatImport, FormData>(traiterImport, { etape: "choix" });
  const [fichier, setFichier] = useState<File | null>(null);
  const [lecture, setLecture] = useState<Lecture | null>(null);
  const [, demarrer] = useTransition();
  const champ = useRef<HTMLInputElement>(null);
  const actionLancee = useRef(false);
  const debutLecture = lecture?.debut;

  useEffect(() => {
    if (etat.etape !== "fait") return;
    signalerImportEnregistre();
    const minuterie = window.setTimeout(() => router.refresh(), 900);
    return () => window.clearTimeout(minuterie);
  }, [etat.etape, router]);

  useEffect(() => {
    if (debutLecture === undefined) return;
    const intervalle = window.setInterval(() => {
      setLecture((courante) => courante
        ? { ...courante, valeur: Math.min(90, ((Date.now() - courante.debut) / 900) * 90) }
        : null);
    }, 70);
    return () => window.clearInterval(intervalle);
  }, [debutLecture]);

  useEffect(() => {
    if (debutLecture === undefined || enCours || !actionLancee.current) return;
    actionLancee.current = false;
    const attente = Math.max(0, 950 - (Date.now() - debutLecture));
    const minuterie = window.setTimeout(() => {
      setLecture((courante) => courante ? { ...courante, valeur: 100 } : null);
      window.setTimeout(() => setLecture(null), 300);
    }, attente);
    return () => window.clearTimeout(minuterie);
  }, [debutLecture, enCours]);

  // Le fichier reste en mémoire dans la page entre l'aperçu et la confirmation ; le serveur le relit à chaque étape.
  const lancer = (mode: "apercu" | "importer" | "annuler") => {
    const f = new FormData();
    f.set("mode", mode);
    if (fichier && mode !== "annuler") f.set("fichier", fichier);
    if (mode === "annuler") {
      actionLancee.current = false;
      setLecture(null);
    } else {
      actionLancee.current = true;
      setLecture({ mode, debut: Date.now(), valeur: 0 });
    }
    demarrer(() => envoyer(f));
  };
  const recommencer = () => {
    setFichier(null);
    if (champ.current) champ.current.value = "";
    lancer("annuler");
  };

  if (etat.etape === "fait") {
    return (
      <div className="flex flex-col gap-4 rounded-lg border border-filet bg-carte p-5">
        {lecture ? <BarreLecture lecture={lecture} /> : null}
        <Message>
          Import enregistré : {etat.nouvelles} {etat.nouvelles > 1 ? "nouveaux exercices réalisés ajoutés" : "nouvel exercice réalisé ajouté"}
          {etat.nouvelles > 1 ? "s" : ""}, {etat.dejaImportees} déjà importée{etat.dejaImportees > 1 ? "s" : ""}.
          {etat.rejetees ? ` ${etat.rejetees} ligne(s) rejetée(s), détaillée(s) dans l'historique.` : ""}
        </Message>
        <Bouton variante="contour" className="self-start" onClick={recommencer}>
          Importer un autre fichier
        </Bouton>
      </div>
    );
  }

  if (etat.etape === "apercu") {
    const a = etat.apercu;
    return (
      <div className="flex flex-col gap-5 rounded-lg border border-filet bg-carte p-5">
        {lecture ? <BarreLecture lecture={lecture} /> : null}
        <div className="flex flex-col gap-1">
          <h3 className="font-serif text-xl font-medium">Avant d&apos;enregistrer</h3>
          <p className="text-sm text-doux">
            {a.fichier}
            {a.premiere && a.derniere ? ` · du ${jour.format(new Date(a.premiere))} au ${jour.format(new Date(a.derniere))}` : ""}
          </p>
        </div>
        <dl>
          <Ligne nom="Lignes lues" valeur={a.lues} />
          <Ligne nom="Nouveaux exercices réalisés" valeur={a.nouvelles} accent />
          <Ligne nom="Déjà importées (ignorées)" valeur={a.dejaImportees} />
          <Ligne nom="Lignes rejetées" valeur={a.rejets.length} />
          <Ligne nom="Épreuves" valeur={a.epreuves} />
        </dl>
        {a.identiquesDansFichier > 0 ? (
          <p className="border-l-2 border-ocre pl-3 text-sm leading-5">
            {a.identiquesDansFichier} ligne(s) identique(s) à une autre dans ce fichier : elles sont conservées, rien n&apos;est
            fusionné ni supprimé automatiquement.
          </p>
        ) : null}
        {a.epreuvesInconnues.length > 0 ? (
          <p className="border-l-2 border-ocre pl-3 text-sm leading-5">
            Épreuve(s) pas encore classée(s) par aptitude, importée(s) quand même : {a.epreuvesInconnues.join(", ")}.
          </p>
        ) : null}
        {a.rejets.length > 0 ? (
          <details className="text-sm">
            <summary className="cursor-pointer font-semibold">Voir les lignes rejetées</summary>
            <ul className="mt-2 flex flex-col gap-1 font-mono text-xs">
              {a.rejets.slice(0, 50).map((r) => (
                <li key={r.ligne}>
                  Ligne {r.ligne} : {r.raison}
                </li>
              ))}
            </ul>
          </details>
        ) : null}
        <div className="flex flex-wrap gap-3">
          <Bouton onClick={() => lancer("importer")} disabled={enCours || lecture !== null || a.nouvelles === 0}>
            {a.nouvelles === 0 ? "Rien de nouveau à importer" : `Importer ${a.nouvelles} exercice${a.nouvelles > 1 ? "s" : ""} réalisé${a.nouvelles > 1 ? "s" : ""}`}
          </Bouton>
          <Bouton variante="contour" onClick={recommencer} disabled={enCours || lecture !== null}>
            Annuler
          </Bouton>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 rounded-lg border border-filet bg-carte p-5">
      {lecture ? <BarreLecture lecture={lecture} /> : null}
      <section className="flex flex-col gap-4 rounded-lg bg-surligneur p-4" aria-labelledby="titre-aide-export">
        <div>
          <h3 id="titre-aide-export" className="font-serif text-lg font-semibold">Récupérer tes résultats Pilotest</h3>
          <p className="mt-1 text-sm leading-5 text-doux">Pilotest s&apos;ouvre directement sur la page d&apos;export. Télécharge ton CSV, puis reviens le déposer ici.</p>
        </div>
        <a href="https://www.pilotest.com/fr/results" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 w-fit items-center justify-center gap-2 rounded-full bg-bleu px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:shadow-md">
          Ouvrir mes résultats Pilotest <span aria-hidden="true">↗</span>
        </a>
        <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-2" role="img" aria-label="Tutoriel animé : ouvrir Pilotest, télécharger le fichier CSV, puis le déposer dans MyCadet">
          <div className="import-tuto-etape import-tuto-etape--pilotest flex min-h-20 flex-col items-center justify-center gap-1 rounded-xl border border-filet bg-carte p-2 text-center">
            <span className="grid size-8 place-items-center rounded-full bg-bleu/10 text-lg font-bold text-bleu">P</span>
            <span className="text-[0.68rem] font-semibold">Pilotest</span>
          </div>
          <span aria-hidden="true" className="import-tuto-fichier text-vert">→</span>
          <div className="import-tuto-etape import-tuto-etape--csv flex min-h-20 flex-col items-center justify-center gap-1 rounded-xl border border-filet bg-carte p-2 text-center">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-8 text-ocre" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10z"/><path d="M13 3v7h7M8 15h8M8 18h6"/></svg>
            <span className="text-[0.68rem] font-semibold">Ton fichier CSV</span>
          </div>
          <span aria-hidden="true" className="import-tuto-fichier text-vert">→</span>
          <div className="import-tuto-etape import-tuto-etape--mycadet flex min-h-20 flex-col items-center justify-center gap-1 rounded-xl border border-filet bg-carte p-2 text-center">
            <span className="grid size-8 place-items-center rounded-full bg-jaune text-sm font-black text-encre">M</span>
            <span className="text-[0.68rem] font-semibold">MyCadet</span>
          </div>
        </div>
        <ol className="grid gap-2 text-sm leading-5 sm:grid-cols-3">
          <li><strong>1.</strong> Ouvre la page Pilotest avec le bouton ci-dessus.</li>
          <li><strong>2.</strong> Télécharge le fichier de résultats au format CSV.</li>
          <li><strong>3.</strong> Reviens ici et choisis ce fichier.</li>
        </ol>
      </section>
      <label htmlFor="fichier" className="flex flex-col gap-2">
        <span className="font-serif text-xl font-medium">Importer un export Pilotest</span>
        <span className="text-sm leading-5 text-doux">Tu peux réimporter un historique : seuls les nouveaux exercices réalisés seront ajoutés.</span>
      </label>
      <input
        ref={champ}
        id="fichier"
        type="file"
        accept=".csv,text/csv"
        disabled={enCours || lecture !== null}
        onChange={(e) => setFichier(e.target.files?.[0] ?? null)}
        className="text-sm file:mr-3 file:min-h-11 file:rounded-full file:border file:border-encre file:bg-transparent file:px-4 file:text-sm file:font-semibold file:text-encre"
      />
      {etat.erreur ? <Message type="erreur">{etat.erreur}</Message> : null}
      <Bouton className="self-start" onClick={() => lancer("apercu")} disabled={!fichier || enCours || lecture !== null}>
        {enCours ? "Lecture…" : "Vérifier le fichier"}
      </Bouton>
    </div>
  );
}
