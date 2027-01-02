"use client";

import Link from "next/link";
import { useActionState } from "react";
import { envoyerDemandeAmi, repondreDemandeAmi, retirerAmi, type EtatActionAmis } from "./actions";

type LigneClassement = {
  rang: number;
  pseudo: string;
  moi: boolean;
  relation_id: string | null;
  psy0: number | null;
  psy1: number | null;
  psy2: number | null;
  exercice_fetiche: string | null;
};
type Demande = { id: string; pseudo: string; created_at: string };
export type TableauAmis = { pseudo: string | null; classement: LigneClassement[]; recues: Demande[]; envoyees: Demande[] };

function EtatMessage({ etat }: { etat: EtatActionAmis }) {
  return etat.erreur ? <p role="alert" className="text-sm text-erreur">{etat.erreur}</p>
    : etat.info ? <p role="status" className="text-sm text-vert">{etat.info}</p> : null;
}

function AjouterAmi() {
  const [etat, action, enCours] = useActionState(envoyerDemandeAmi, {});
  return (
    <form action={action} className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <label className="flex flex-1 flex-col gap-1 text-sm text-doux" htmlFor="pseudo-ami">
        Ajouter avec son pseudo
        <span className="flex min-h-11 items-center gap-2 rounded-md border border-filet bg-fond px-3 text-encre">
          <span aria-hidden="true" className="text-doux">@</span>
          <input id="pseudo-ami" name="pseudo" autoComplete="off" minLength={3} maxLength={20} pattern="[A-Za-z0-9_]{3,20}" required placeholder="pseudo" className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-doux/70" />
        </span>
      </label>
      <button disabled={enCours} className="min-h-11 rounded-full bg-bleu px-5 text-sm font-semibold text-white disabled:opacity-60">{enCours ? "Envoi…" : "Envoyer une demande"}</button>
      <EtatMessage etat={etat} />
    </form>
  );
}

function DemandeRecue({ demande }: { demande: Demande }) {
  const [etat, action, enCours] = useActionState(repondreDemandeAmi, {});
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-filet bg-fond p-3">
      <span className="font-medium text-encre">@{demande.pseudo}</span>
      <form action={action} className="flex items-center gap-2">
        <input type="hidden" name="id" value={demande.id} />
        <button name="decision" value="refuser" disabled={enCours} className="min-h-10 rounded-full border border-filet px-4 text-sm">Refuser</button>
        <button name="decision" value="accepter" disabled={enCours} className="min-h-10 rounded-full bg-bleu px-4 text-sm font-semibold text-white">Accepter</button>
      </form>
      <EtatMessage etat={etat} />
    </div>
  );
}

function RetirerRelation({ id }: { id: string }) {
  const [etat, action, enCours] = useActionState(retirerAmi, {});
  return <form action={action} className="flex flex-wrap items-center gap-2"><input type="hidden" name="id" value={id} /><button disabled={enCours} className="min-h-9 rounded-full border border-filet px-3 text-xs text-doux">{enCours ? "…" : "Retirer"}</button><EtatMessage etat={etat} /></form>;
}

function Score({ value }: { value: number | null }) {
  if (value === null) return <span className="text-doux">—</span>;
  const couleur = value >= 80 ? "text-vert" : value >= 60 ? "text-bleu" : value >= 40 ? "text-ocre" : "text-erreur";
  return <span className={`font-semibold tabular-nums ${couleur}`}>{value}<span className="text-xs font-normal">/100</span></span>;
}

export function AmisCarnet({ tableau, indisponible = false }: { tableau: TableauAmis | null; indisponible?: boolean }) {
  return (
    <section id="amis" className="flex flex-col gap-5 rounded-lg border border-filet bg-carte p-5 sm:p-6" aria-labelledby="titre-amis">
      <header>
        <p className="text-xs font-bold tracking-wider text-ocre uppercase">Entraîne-toi à plusieurs</p>
        <h2 id="titre-amis" className="mt-1 font-serif text-2xl font-medium">Tes amis et votre classement</h2>
        <p className="mt-1 text-sm leading-6 text-doux">Compare tes indices PSY0, PSY1 et PSY2. En mode privé, seuls tes amis acceptés les voient ; en mode public, les membres connectés peuvent aussi te trouver dans l’annuaire. Tes séries détaillées restent privées.</p>
      </header>
      <Link href="/communaute" className="self-start inline-flex min-h-10 items-center gap-2 rounded-full bg-bleu px-4 py-2 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:shadow-md">Ouvrir la Communauté <span aria-hidden="true">→</span></Link>
      {!tableau ? (
        <div className="rounded-md bg-fond p-4 text-sm leading-6 text-doux">
          {indisponible
            ? "Le classement sera disponible après l’activation de la mise à jour des données."
            : <>Choisis d’abord un pseudo unique dans <Link href="/profil" className="text-vert underline underline-offset-2">ton profil</Link> pour que tes amis puissent te trouver.</>}
        </div>
      ) : (
        <>
          <p className="text-sm text-doux">Ton pseudo : <strong className="text-encre">@{tableau.pseudo}</strong> · les demandes doivent être acceptées avant le partage.</p>
          <AjouterAmi />
          {tableau.recues.length > 0 ? <div className="flex flex-col gap-2"><h3 className="text-sm font-semibold">Demandes reçues</h3>{tableau.recues.map((d) => <DemandeRecue key={d.id} demande={d} />)}</div> : null}
          {tableau.envoyees.length > 0 ? <div className="flex flex-col gap-2"><h3 className="text-sm font-semibold">Demandes en attente</h3>{tableau.envoyees.map((d) => <div key={d.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-fond p-3 text-sm"><span>@{d.pseudo} · en attente</span><RetirerRelation id={d.id} /></div>)}</div> : null}
          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-semibold">Classement des amis acceptés</h3>
            {tableau.classement.length <= 1 ? <p className="rounded-md bg-fond p-4 text-sm text-doux">Ton classement apparaîtra ici quand un ami aura accepté ta demande.</p> : null}
            {tableau.classement.map((ligne) => (
              <article key={ligne.moi ? "moi" : ligne.relation_id ?? ligne.pseudo} className={`rounded-md border p-3 sm:p-4 ${ligne.moi ? "border-bleu bg-bleu/5" : "border-filet bg-fond"}`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3"><span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-jaune font-bold text-encre">{ligne.rang}</span><div className="min-w-0"><p className="truncate font-semibold">@{ligne.pseudo}{ligne.moi ? " · toi" : ""}</p><p className="text-xs text-doux">Indices de préparation / 100</p></div></div>
                  {!ligne.moi && ligne.relation_id ? <RetirerRelation id={ligne.relation_id} /> : null}
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                  {([["PSY0", ligne.psy0], ["PSY1", ligne.psy1], ["PSY2", ligne.psy2]] as const).map(([nom, score]) => <div key={nom} className="rounded bg-carte px-2 py-2"><p className="text-[11px] font-semibold tracking-wide text-doux">{nom}</p><Score value={score} /></div>)}
                </div>
                {!ligne.moi && ligne.exercice_fetiche ? <p className="mt-3 text-sm text-doux">Exercice fétiche : <span className="font-semibold text-encre">{ligne.exercice_fetiche}</span></p> : null}
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
