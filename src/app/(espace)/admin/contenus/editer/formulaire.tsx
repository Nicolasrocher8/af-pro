"use client";

import { useActionState } from "react";
import { Bouton, Champ, Message } from "@/components/ui";
import { ecrireSources, NIVEAUX, RUBRIQUES, type Fiche } from "@/lib/contenus/fiche";
import { enregistrerFiche } from "../actions";

const styleChamp =
  "min-h-11 border-0 border-b border-encre bg-transparent px-0 py-2 text-base text-encre outline-none focus:border-vert";
const styleZone = "rounded border border-filet bg-transparent p-3 font-mono text-sm leading-6 outline-none focus:border-vert";

function Etiquette({ pour, children }: { pour: string; children: React.ReactNode }) {
  return (
    <label htmlFor={pour} className="text-sm text-doux">
      {children}
    </label>
  );
}

export function FormulaireFiche({ fiche, aptitudes }: { fiche: Fiche | null; aptitudes: { id: string; nom: string }[] }) {
  const [etat, envoyer, enCours] = useActionState(enregistrerFiche, {});
  const aujourdhui = new Date().toISOString().slice(0, 10);
  return (
    <form action={envoyer} className="flex max-w-2xl flex-col gap-5">
      {fiche ? <input type="hidden" name="id" value={fiche.id} /> : null}
      <Champ id="titre" name="titre" label="Titre" required maxLength={140} defaultValue={fiche?.titre} />
      <Champ
        id="slug"
        name="slug"
        label="Adresse de la fiche"
        aide="Minuscules, chiffres et tirets : par exemple deroule-psy0."
        required
        pattern="[a-z0-9\-]{2,80}"
        defaultValue={fiche?.slug}
      />
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <Etiquette pour="rubrique">Rubrique</Etiquette>
          <select id="rubrique" name="rubrique" className={styleChamp} defaultValue={fiche?.rubrique ?? "psy0"}>
            {Object.entries(RUBRIQUES).map(([v, nom]) => (
              <option key={v} value={v}>
                {nom}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Etiquette pour="niveau">Fiabilité</Etiquette>
          <select id="niveau" name="niveau" className={styleChamp} defaultValue={fiche?.niveau_fiabilite ?? "N4"}>
            {NIVEAUX.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Etiquette pour="aptitude">Aptitude liée</Etiquette>
          <select id="aptitude" name="aptitude" className={styleChamp} defaultValue={fiche?.aptitude_id ?? ""}>
            <option value="">Aucune</option>
            {aptitudes.map((a) => (
              <option key={a.id} value={a.id}>
                {a.nom}
              </option>
            ))}
          </select>
        </div>
        <Champ id="ordre" name="ordre" label="Ordre dans la rubrique" type="number" step={1} defaultValue={fiche?.ordre ?? 0} />
      </div>
      <Champ id="resume" name="resume" label="Résumé (facultatif)" maxLength={300} defaultValue={fiche?.resume} />
      <div className="flex flex-col gap-1.5">
        <Etiquette pour="corps">Texte</Etiquette>
        <textarea id="corps" name="corps" required rows={18} maxLength={30000} className={styleZone} defaultValue={fiche?.corps ?? ""} />
        <p className="text-xs leading-5 text-doux">
          ## titre · ### sous-titre · - puce · 1. étape · &gt; encadré · **gras** · [texte](https://lien)
        </p>
      </div>
      <div className="flex flex-col gap-1.5">
        <Etiquette pour="sources">Sources, une par ligne</Etiquette>
        <textarea
          id="sources"
          name="sources"
          rows={4}
          className={styleZone}
          placeholder="Air France | https://… | 2026-12-11"
          defaultValue={fiche ? ecrireSources(fiche.sources) : ""}
        />
        <p className="text-xs text-doux">Nom | adresse https | date de consultation. Obligatoire pour N1, N2 et N3.</p>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Champ id="publie_le" name="publie_le" label="Publiée le" type="date" required defaultValue={fiche?.publie_le ?? aujourdhui} />
        <Champ id="verifie_le" name="verifie_le" label="Vérifiée le" type="date" required defaultValue={fiche?.verifie_le ?? aujourdhui} />
      </div>
      <label className="flex items-center gap-3 text-base">
        <input type="checkbox" name="publie" defaultChecked={fiche?.publie ?? false} className="size-5 accent-[var(--vert)]" />
        Publiée (visible des candidats)
      </label>
      <label className="flex items-center gap-3 text-base">
        <input type="checkbox" name="premium" defaultChecked={fiche?.premium ?? false} className="size-5 accent-[var(--vert)]" />
        Premium (titre et résumé visibles de tous, texte réservé aux abonnés)
      </label>
      <Bouton type="submit" disabled={enCours}>
        Enregistrer
      </Bouton>
      {etat.erreur ? <Message type="erreur">{etat.erreur}</Message> : null}
    </form>
  );
}
