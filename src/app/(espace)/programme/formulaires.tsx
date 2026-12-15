"use client";

import { useActionState, useState } from "react";
import { Bouton, Champ, Message } from "@/components/ui";
import { ETAPES, NATURES, type Echeance } from "@/lib/programme/echeances";
import { DUREES_SEANCE } from "@/lib/programme/programme";
import { enregistrerEcheance, enregistrerReglages } from "./actions";

const styleSelect =
  "min-h-11 border-0 border-b border-encre bg-transparent px-0 py-2 text-base text-encre outline-none focus:border-vert";

function Choix({ id, label, children, ...props }: React.ComponentProps<"select"> & { id: string; label: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm text-doux">
        {label}
      </label>
      <select id={id} className={styleSelect} {...props}>
        {children}
      </select>
    </div>
  );
}

export function FormulaireReglages({ seances, minutes }: { seances: number; minutes: number }) {
  const [etat, envoyer, enCours] = useActionState(enregistrerReglages, {});
  return (
    <form action={envoyer} className="grid max-w-md grid-cols-2 items-end gap-4">
      <Choix id="seances" name="seances" label="Séances par semaine" defaultValue={seances}>
        {[1, 2, 3, 4, 5, 6, 7].map((n) => (
          <option key={n} value={n}>
            {n}
          </option>
        ))}
      </Choix>
      <Choix id="minutes" name="minutes" label="Durée d'une séance" defaultValue={minutes}>
        {DUREES_SEANCE.map((n) => (
          <option key={n} value={n}>
            {n} min
          </option>
        ))}
      </Choix>
      <div className="col-span-2 flex flex-col gap-2">
        <Bouton type="submit" variante="contour" disabled={enCours}>
          Enregistrer mes disponibilités
        </Bouton>
        {etat.erreur ? <Message type="erreur">{etat.erreur}</Message> : null}
        {etat.info ? <Message>{etat.info}</Message> : null}
      </div>
    </form>
  );
}

export function FormulaireEcheance({ echeance, champDate }: { echeance: Echeance | null; champDate: string }) {
  const [etat, envoyer, enCours] = useActionState(enregistrerEcheance, {});
  const [nature, setNature] = useState<string>(echeance?.nature ?? "personnelle");
  return (
    <form action={envoyer} className="flex max-w-md flex-col gap-5" key={echeance?.id ?? "nouvelle"}>
      {echeance ? <input type="hidden" name="id" value={echeance.id} /> : null}
      <Champ id="libelle" name="libelle" label="Nom" required maxLength={120} defaultValue={echeance?.libelle ?? ""} placeholder="Ex. : passage du PSY0" />
      <Choix id="etape" name="etape" label="Étape" defaultValue={echeance?.etape ?? "psy0"}>
        {Object.entries(ETAPES).map(([v, nom]) => (
          <option key={v} value={v}>
            {nom}
          </option>
        ))}
      </Choix>
      <Champ id="date" name="date" type="datetime-local" label="Date et heure (heure de Paris)" required defaultValue={champDate} />
      <Choix id="nature" name="nature" label="Nature de la date" value={nature} onChange={(e) => setNature(e.target.value)}>
        {Object.entries(NATURES).map(([v, nom]) => (
          <option key={v} value={v}>
            {nom}
          </option>
        ))}
      </Choix>
      <Champ
        id="source"
        name="source"
        type="url"
        label={nature === "officielle" ? "Source (obligatoire)" : "Source (facultatif)"}
        required={nature === "officielle"}
        defaultValue={echeance?.source_url ?? ""}
        placeholder="https://"
        aide={
          nature === "officielle"
            ? "Le lien vers la page qui annonce cette date."
            : nature === "previsionnelle"
              ? "Une estimation : elle sera toujours affichée comme prévisionnelle."
              : "Ton propre objectif : il sera toujours affiché comme personnel."
        }
      />
      <Bouton type="submit" disabled={enCours}>
        {echeance ? "Enregistrer les modifications" : "Ajouter l'échéance"}
      </Bouton>
      {etat.erreur ? <Message type="erreur">{etat.erreur}</Message> : null}
      {etat.info ? <Message>{etat.info}</Message> : null}
    </form>
  );
}
