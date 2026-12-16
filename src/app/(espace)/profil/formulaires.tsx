"use client";

import { useActionState, useState } from "react";
import { SelectAvionPrefere } from "@/components/select-avion-prefere";
import { Bouton, Champ, Message } from "@/components/ui";
import { textes } from "@/i18n";
import { appliquerCodeFamille, enregistrerAvatar, enregistrerAvionPrefere, enregistrerProfil, enregistrerPseudo, enregistrerVisibilite, supprimerCompte } from "./actions";

const t = textes();

type Profil = { prenom: string | null; profil_candidat: string | null };

export function FormulairePseudo({ pseudo }: { pseudo: string | null }) {
  const [etat, envoyer, enCours] = useActionState(enregistrerPseudo, {});
  return (
    <form action={envoyer} className="flex max-w-2xl flex-col gap-3 rounded-lg border border-filet bg-carte p-4">
      <div>
        <h2 className="font-serif text-xl font-medium">Pseudo pour les amis</h2>
        <p className="mt-1 text-sm text-doux">Tes amis pourront te retrouver avec ce pseudo unique. Le choix de visibilité ci-dessous détermine qui peut voir tes indices.</p>
      </div>
      <label htmlFor="pseudo-amis" className="text-sm text-doux">Ton pseudo</label>
      <div className="flex items-center gap-2">
        <span aria-hidden="true" className="text-doux">@</span>
        <input
          id="pseudo-amis"
          name="pseudo"
          defaultValue={pseudo ?? ""}
          autoComplete="off"
          minLength={3}
          maxLength={20}
          pattern="[A-Za-z0-9_]{3,20}"
          title="3 à 20 lettres, chiffres ou _"
          required
          className="min-h-11 w-full border-0 border-b border-encre bg-transparent px-0 py-2 text-base text-encre outline-none focus:border-vert"
        />
      </div>
      <p className="text-xs text-doux">3 à 20 caractères : lettres, chiffres et tiret bas. Le pseudo doit être disponible.</p>
      {etat.erreur ? <p role="alert" className="text-sm text-erreur">{etat.erreur}</p> : null}
      {etat.info ? <p role="status" className="text-sm text-vert">{etat.info}</p> : null}
      <Bouton type="submit" disabled={enCours} className="self-start">{enCours ? "Enregistrement…" : "Enregistrer le pseudo"}</Bouton>
    </form>
  );
}

export function FormulaireVisibilite({ visibilite }: { visibilite: "prive" | "public" }) {
  const [etat, envoyer, enCours] = useActionState(enregistrerVisibilite, {});
  return (
    <form action={envoyer} className="flex max-w-2xl flex-col gap-3 rounded-lg border border-filet bg-carte p-4">
      <div>
        <h2 className="font-serif text-xl font-medium">Visibilité du profil</h2>
        <p className="mt-1 text-sm leading-6 text-doux">Privé : seuls tes amis acceptés voient tes indices. Public : les membres connectés peuvent trouver ton profil et comparer tes indices PSY0, PSY1 et PSY2. Tes séries détaillées, ton nom et ton adresse e-mail ne sont jamais affichés.</p>
      </div>
      <label className="flex min-h-11 items-center gap-3 text-sm"><input type="radio" name="visibilite" value="prive" defaultChecked={visibilite === "prive"} className="size-4 accent-[var(--bleu)]" /> Privé</label>
      <label className="flex min-h-11 items-center gap-3 text-sm"><input type="radio" name="visibilite" value="public" defaultChecked={visibilite === "public"} className="size-4 accent-[var(--bleu)]" /> Public</label>
      {visibilite === "public" ? <p className="text-xs text-doux">Un pseudo est nécessaire pour apparaître dans l’annuaire. Ajoute-le juste au-dessus si ce n’est pas déjà fait. Un lien de photo déjà créé peut rester valide jusqu’à 10 minutes après le retour en privé.</p> : null}
      {etat.erreur ? <Message type="erreur">{etat.erreur}</Message> : null}
      {etat.info ? <Message>{etat.info}</Message> : null}
      <Bouton type="submit" disabled={enCours} className="self-start">{enCours ? "Enregistrement…" : "Enregistrer la visibilité"}</Bouton>
    </form>
  );
}

const PILULE =
  "flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-filet px-4 text-sm has-checked:border-bleu has-checked:bg-bleu has-checked:text-white";

export function FormulaireProfil({ profil }: { profil: Profil }) {
  const [etat, envoyer, enCours] = useActionState(enregistrerProfil, {});
  return (
    <form action={envoyer} className="flex max-w-2xl flex-col gap-6">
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
      {etat.erreur ? <Message type="erreur">{etat.erreur}</Message> : null}
      {etat.info ? <Message>{etat.info}</Message> : null}
      <Bouton type="submit" disabled={enCours} className="self-start">
        {t.profil.enregistrer}
      </Bouton>
    </form>
  );
}

export function FormulaireAvionPrefere({ valeur }: { valeur: string | null }) {
  const [etat, envoyer, enCours] = useActionState(enregistrerAvionPrefere, {});
  return (
    <form action={envoyer} className="flex max-w-2xl flex-col gap-3 border-t border-filet pt-6">
      <div>
        <h2 className="font-serif text-xl font-medium">Mon avion préféré</h2>
        <p className="mt-1 text-sm text-doux">C’est un choix personnel, privé, sans effet sur MyCadet.</p>
      </div>
      <SelectAvionPrefere value={valeur ?? undefined} />
      {etat.erreur ? <Message type="erreur">{etat.erreur}</Message> : null}
      {etat.info ? <Message>{etat.info}</Message> : null}
      <Bouton type="submit" disabled={enCours} className="self-start">Enregistrer</Bouton>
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

const TEINTS_PILOTE = [
  { valeur: "defaut", nom: "Par défaut", emoji: "" },
  { valeur: "clair", nom: "Clair", emoji: "🏻" },
  { valeur: "clair_moyen", nom: "Clair moyen", emoji: "🏼" },
  { valeur: "moyen", nom: "Moyen", emoji: "🏽" },
  { valeur: "fonce_moyen", nom: "Foncé moyen", emoji: "🏾" },
  { valeur: "fonce", nom: "Foncé", emoji: "🏿" },
] as const;

function emojiPilote(pilote: string, teint: string) {
  const personne = pilote === "homme" ? "👨" : "👩";
  const modificateur = TEINTS_PILOTE.find((t) => t.valeur === teint)?.emoji ?? "";
  return `${personne}${modificateur}\u200d✈️`;
}

export function FormulaireAvatar({ avatarUrl, pilote, teint }: { avatarUrl: string | null; pilote: string; teint: string }) {
  const [etat, envoyer, enCours] = useActionState(enregistrerAvatar, {});
  const [piloteSelectionne, setPiloteSelectionne] = useState(pilote === "homme" ? "homme" : "femme");
  const [teintSelectionne, setTeintSelectionne] = useState(TEINTS_PILOTE.some((t) => t.valeur === teint) ? teint : "defaut");
  return (
    <form action={envoyer} className="flex max-w-2xl flex-col gap-4 rounded-lg border border-filet bg-carte p-4">
      <div className="flex items-center gap-4">
        <div role="img" aria-label={avatarUrl ? "Photo de profil" : `Avatar pilote ${piloteSelectionne === "homme" ? "homme" : "femme"}, teint ${TEINTS_PILOTE.find((t) => t.valeur === teintSelectionne)?.nom.toLowerCase() ?? "par défaut"}`} className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-filet bg-surligneur text-5xl leading-none">
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatarUrl} alt="" className="size-full object-cover" />
          ) : emojiPilote(piloteSelectionne, teintSelectionne)}
        </div>
        <div>
          <h2 className="font-serif text-xl font-medium">Photo de profil</h2>
          <p className="mt-1 text-sm text-doux">Ajoute une photo, ou garde un avatar pilote.</p>
        </div>
      </div>
      <fieldset className="flex flex-wrap gap-3 text-sm">
        <legend className="mb-2 text-doux">Avatar affiché</legend>
        <label className={PILULE}><input type="radio" name="avatar_mode" value="pilote" defaultChecked={!avatarUrl} className="size-4 accent-[var(--vert)]" /> Avatar pilote</label>
        <label className={PILULE}><input type="radio" name="avatar_mode" value="photo" defaultChecked={!!avatarUrl} className="size-4 accent-[var(--vert)]" /> Ma photo</label>
      </fieldset>
      <fieldset key={piloteSelectionne} className="flex flex-wrap gap-4 text-sm">
        <legend className="mb-2 text-doux">Choisis ton avatar pilote</legend>
        <label className="flex min-h-11 items-center gap-2"><input type="radio" name="avatar_pilote" value="femme" defaultChecked={piloteSelectionne === "femme"} onChange={() => setPiloteSelectionne("femme")} className="size-4 accent-[var(--vert)]" /> 👩‍✈️ Pilote femme</label>
        <label className="flex min-h-11 items-center gap-2"><input type="radio" name="avatar_pilote" value="homme" defaultChecked={piloteSelectionne === "homme"} onChange={() => setPiloteSelectionne("homme")} className="size-4 accent-[var(--vert)]" /> 👨‍✈️ Pilote homme</label>
      </fieldset>
      <fieldset key={teintSelectionne} className="flex flex-wrap gap-3 text-sm">
        <legend className="mb-2 text-doux">Teint de l’emoji</legend>
        {TEINTS_PILOTE.map((t) => (
          <label key={t.valeur} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-filet px-3 has-checked:border-bleu has-checked:bg-bleu has-checked:text-white">
            <input type="radio" name="avatar_pilote_teint" value={t.valeur} defaultChecked={teintSelectionne === t.valeur} onChange={() => setTeintSelectionne(t.valeur)} className="size-4 accent-[var(--vert)]" />
            <span aria-hidden="true">{emojiPilote(piloteSelectionne, t.valeur)}</span>
            <span>{t.nom}</span>
          </label>
        ))}
      </fieldset>
      <label className="flex flex-col gap-1.5 text-sm text-doux">
        <span>Importer une photo (JPEG, PNG ou WebP, 4 Mo maximum)</span>
        <input type="file" name="photo" accept="image/jpeg,image/png,image/webp" className="min-h-11 text-sm file:mr-3 file:min-h-10 file:rounded-full file:border file:border-filet file:bg-carte file:px-4 file:text-encre" />
      </label>
      {etat.erreur ? <Message type="erreur">{etat.erreur}</Message> : null}
      {etat.info ? <Message>{etat.info}</Message> : null}
      <Bouton type="submit" disabled={enCours} className="self-start">{enCours ? "Enregistrement…" : "Enregistrer l’avatar"}</Bouton>
    </form>
  );
}

export function FormulaireCodeFamille() {
  const [etat, envoyer, enCours] = useActionState(appliquerCodeFamille, {});
  return (
    <form action={envoyer} className="flex max-w-md flex-col gap-4 rounded-lg border border-filet p-4">
      <div className="flex flex-col gap-1">
        <p className="text-sm leading-5 text-doux">Saisis ton code pour activer Premium sur ton compte.</p>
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
