"use client";

import { useActionState } from "react";
import { Bouton, Champ, Message } from "@/components/ui";
import { textes } from "@/i18n";
import { appliquerCodeFamille, enregistrerAvatar, enregistrerProfil, supprimerCompte } from "./actions";

const t = textes();

type Apparence = { preset?: string; palette?: string; densite?: string; contraste?: string; verre?: string; mouvement?: string; fond?: string; police?: string; coins?: string };
type Profil = { prenom: string | null; profil_candidat: string | null; theme: string; apparence?: Apparence | null };

const PRESETS = [
  ["minuit", "Minuit · verre", "#23324d, #c2a982"], ["papier", "Papier", "#f6f3ec, #1b2433"],
  ["neon", "Néon", "#4266ed, #a855f7"], ["aurore", "Aurore", "#f16a55, #d62e70"],
  ["ardoise", "Ardoise compacte", "#50627c, #a9bad0"], ["foret", "Forêt & or", "#286948, #c4a52b"],
] as const;
const CHOIX: Record<string, readonly (readonly [string, string])[]> = {
  palette: [["defaut", "Par défaut"], ["ocean", "Océan"], ["nuit", "Nuit électrique"], ["foret", "Forêt & or"], ["coucher", "Coucher de soleil"], ["rose", "Rose & prune"], ["graphite", "Graphite"]],
  densite: [["aeree", "Aérée"], ["compacte", "Compacte"]], contraste: [["normal", "Normal"], ["eleve", "Élevé"]],
  verre: [["leger", "Léger"], ["apple", "Apple"], ["intense", "Intense"], ["aucun", "Désactivé"]],
  mouvement: [["calme", "Calme"], ["normal", "Normal"], ["vif", "Vif"]], fond: [["halo", "Halo de lumière"], ["grille", "Quadrillage"], ["uni", "Uni"]],
  police: [["editoriale", "Éditoriale"], ["moderne", "Moderne"], ["systeme", "Système"]], coins: [["nets", "Nets"], ["doux", "Doux"], ["ronds", "Ronds"]],
};

const PILULE =
  "flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-filet px-4 text-sm has-checked:border-encre has-checked:bg-encre has-checked:text-sur-encre";

export function FormulaireProfil({ profil, logo }: { profil: Profil; logo: string }) {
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
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm text-doux">Mode</legend>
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
      <section className="flex flex-col gap-4 border-t border-filet pt-5">
        <div>
          <h2 className="font-serif text-xl font-medium">Apparence</h2>
          <p className="mt-1 text-sm leading-5 text-doux">Choisis un style, puis ajuste les détails. Tes préférences suivent ton compte.</p>
        </div>
        <fieldset className="flex flex-col gap-2">
          <legend className="text-sm text-doux">Combinaisons prêtes</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {PRESETS.map(([value, name, gradient]) => <label key={value} className="cursor-pointer rounded-xl border border-filet bg-carte p-3 text-sm has-checked:border-vert has-checked:ring-2 has-checked:ring-vert/30">
              <input type="radio" name="preset" value={value} defaultChecked={(profil.apparence?.preset ?? "papier") === value} className="sr-only" />
              <span className="mb-2 block h-7 rounded-lg" style={{ background: `linear-gradient(110deg, ${gradient})` }} />{name}
            </label>)}
          </div>
        </fieldset>
        <div className="grid gap-3 sm:grid-cols-2">
          {Object.entries(CHOIX).map(([name, options]) => <label key={name} className="flex flex-col gap-1.5 text-sm text-doux">
            <span>{({palette:"Palette", densite:"Densité", contraste:"Contraste", verre:"Verre liquide", mouvement:"Dynamisme", fond:"Fond", police:"Police des titres", coins:"Coins"} as Record<string,string>)[name]}</span>
            <select name={name} defaultValue={profil.apparence?.[name as keyof Apparence] ?? (name === "palette" ? "defaut" : name === "verre" ? "apple" : name === "fond" ? "halo" : name === "police" ? "editoriale" : name === "coins" ? "doux" : name === "densite" ? "aeree" : "normal")} className="min-h-11 rounded-lg border border-filet bg-carte px-3 text-encre">
              {options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>)}
        </div>
      </section>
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

export function FormulaireAvatar({ avatarUrl, pilote }: { avatarUrl: string | null; pilote: string }) {
  const [etat, envoyer, enCours] = useActionState(enregistrerAvatar, {});
  return (
    <form action={envoyer} className="flex max-w-2xl flex-col gap-4 rounded-lg border border-filet bg-carte p-4">
      <div className="flex items-center gap-4">
        <div role="img" aria-label={avatarUrl ? "Photo de profil" : pilote === "homme" ? "Avatar pilote, homme" : "Avatar pilote, femme"} className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-filet bg-surligneur text-4xl">
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatarUrl} alt="" className="size-full object-cover" />
          ) : pilote === "homme" ? "👨‍✈️" : "👩‍✈️"}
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
      <fieldset className="flex flex-wrap gap-4 text-sm">
        <legend className="mb-2 text-doux">Choisis ton avatar pilote</legend>
        <label className="flex min-h-11 items-center gap-2"><input type="radio" name="avatar_pilote" value="femme" defaultChecked={pilote !== "homme"} className="size-4 accent-[var(--vert)]" /> 👩‍✈️ Pilote femme</label>
        <label className="flex min-h-11 items-center gap-2"><input type="radio" name="avatar_pilote" value="homme" defaultChecked={pilote === "homme"} className="size-4 accent-[var(--vert)]" /> 👨‍✈️ Pilote homme</label>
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
