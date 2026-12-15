"use client";

import { useActionState } from "react";
import { Bouton, Champ, Message } from "@/components/ui";
import { textes } from "@/i18n";
import { appliquerCodeFamille, enregistrerProfil, supprimerCompte } from "./actions";

const t = textes();

type Profil = { prenom: string | null; profil_candidat: string | null; theme: string };

const PILULE =
  "flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-filet px-4 text-sm has-checked:border-encre has-checked:bg-encre has-checked:text-sur-encre";

export function FormulaireProfil({ profil, logo }: { profil: Profil; logo: string }) {
  const [etat, envoyer, enCours] = useActionState(enregistrerProfil, {});
  return (
    <form action={envoyer} className="flex max-w-md flex-col gap-6">
      <Champ id="prenom" name="prenom" label={t.profil.prenom} defaultValue={profil.prenom ?? ""} maxLength={60} autoComplete="given-name" />
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm text-doux">{t.profil.situation}</legend>
        {Object.entries(t.profil.situations).map(([valeur, nom]) => (
          <label key={valeur} className="flex min-h-11 items-center gap-3 text-base">
            <input type="radio" name="situation" value={valeur} defaultChecked={profil.profil_candidat === valeur} className="size-4 accent-[var(--vert)]" />
            {nom}
          </label>
        ))}
      </fieldset>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm text-doux">{t.profil.theme}</legend>
        <div className="flex flex-wrap gap-2">
          {Object.entries(t.profil.themes).map(([valeur, nom]) => (
            <label
              key={valeur}
              className="flex min-h-11 cursor-pointer items-center rounded-full border border-filet px-4 text-sm has-checked:border-encre has-checked:bg-encre has-checked:text-sur-encre"
            >
              <input type="radio" name="theme" value={valeur} defaultChecked={profil.theme === valeur} className="sr-only" />
              {nom}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm text-doux">{t.profil.logo}</legend>
        <div className="flex flex-wrap gap-2">
          {Object.entries(t.profil.logos).map(([valeur, nom]) => (
            <label key={valeur} className={PILULE}>
              <input type="radio" name="logo" value={valeur} defaultChecked={logo === valeur} className="sr-only" />
              {valeur === "auto" ? null : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`/logos/logo-${valeur}.png`} alt="" width={20} height={20} className="rounded-[22%]" />
              )}
              {nom}
            </label>
          ))}
        </div>
        <p className="text-xs leading-5 text-doux">{t.profil.logoAide}</p>
      </fieldset>
      {etat.erreur ? <Message type="erreur">{etat.erreur}</Message> : null}
      {etat.info ? <Message>{etat.info}</Message> : null}
      <Bouton type="submit" disabled={enCours} className="self-start">
        {t.profil.enregistrer}
      </Bouton>
    </form>
  );
}

export function FormulaireSuppression() {
  const [etat, envoyer, enCours] = useActionState(supprimerCompte, {});
  return (
    <form action={envoyer} className="flex max-w-md flex-col gap-4">
      <p className="text-sm leading-5">{t.profil.suppressionTexte}</p>
      <Champ id="confirmation" name="confirmation" label={t.profil.suppressionConfirmation} autoComplete="off" required />
      {etat.erreur ? <Message type="erreur">{etat.erreur}</Message> : null}
      <button
        type="submit"
        disabled={enCours}
        className="min-h-11 self-start rounded-full border border-erreur px-5 text-sm font-semibold text-erreur disabled:opacity-50"
      >
        {t.profil.suppressionBouton}
      </button>
    </form>
  );
}

export function FormulaireCodeFamille() {
  const [etat, envoyer, enCours] = useActionState(appliquerCodeFamille, {});
  return (
    <form action={envoyer} className="flex max-w-md flex-col gap-4 rounded-lg border border-filet p-4">
      <div className="flex flex-col gap-1">
        <h3 className="font-serif text-lg font-medium">Code familial</h3>
        <p className="text-sm leading-5 text-doux">Tu as reçu un code ? Utilise-le ici pour activer Premium gratuitement sur ton compte.</p>
      </div>
      <Champ id="code-famille" name="code" label="Code promo" autoComplete="off" maxLength={64} required />
      {etat.erreur ? <Message type="erreur">{etat.erreur}</Message> : null}
      {etat.info ? <Message>{etat.info}</Message> : null}
      <Bouton type="submit" disabled={enCours} className="self-start">
        {enCours ? "Vérification…" : "Activer Premium"}
      </Bouton>
    </form>
  );
}
