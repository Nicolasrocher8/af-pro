"use client";

import { useActionState } from "react";
import { Bouton, Message } from "@/components/ui";
import { DUREES_SEANCE } from "@/lib/programme/programme";
import { SESSIONS_PSY0 } from "@/lib/programme/sessions-psy0";
import { choisirSessionPsy0, enregistrerReglages } from "./actions";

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

export function FormulaireSessionPsy0({ sessionChoisie }: { sessionChoisie: string }) {
  const [etat, envoyer, enCours] = useActionState(choisirSessionPsy0, {});
  return (
    <form action={envoyer} className="flex max-w-md flex-col gap-5">
      <Choix id="session-psy0" name="sessionPsy0" label="Session PSY0 visée" defaultValue={sessionChoisie || ""} required>
        <option value="" disabled>Choisis une session</option>
        {SESSIONS_PSY0.map((session) => (
          <option key={session.date} value={session.date}>{session.libelleChoix}</option>
        ))}
      </Choix>
      <Bouton type="submit" disabled={enCours}>
        Enregistrer ma session
      </Bouton>
      {etat.erreur ? <Message type="erreur">{etat.erreur}</Message> : null}
      {etat.info ? <Message>{etat.info}</Message> : null}
    </form>
  );
}
