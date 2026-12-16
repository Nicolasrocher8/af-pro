"use client";

import { useActionState, useState } from "react";
import { SelectAvionPrefere } from "@/components/select-avion-prefere";
import { Bouton, Champ, Message } from "@/components/ui";
import { textes } from "@/i18n";
import { SESSIONS_PSY0 } from "@/lib/programme/sessions-psy0";
import type { Etat } from "./actions";

const t = textes();

type Props = {
  action: (etat: Etat, f: FormData) => Promise<Etat>;
  bouton: string;
  champs: ("email" | "motDePasse" | "nouveauMotDePasse")[];
  inscription?: boolean;
  actionGoogle?: (formData: FormData) => Promise<void>;
};

export function Formulaire({ action, bouton, champs, inscription, actionGoogle }: Props) {
  const [etat, envoyer, enCours] = useActionState(action, {});
  if (etat.info) return <Message>{etat.info}</Message>;
  return (
    <form action={envoyer} className="flex flex-col gap-5">
      {champs.includes("email") ? (
        <Champ id="email" name="email" type="email" label={t.comptes.email} autoComplete="email" required defaultValue={etat.email} />
      ) : null}
      {champs.includes("motDePasse") ? (
        <Champ
          id="motDePasse"
          name="motDePasse"
          type="password"
          label={t.comptes.motDePasse}
          autoComplete={inscription ? "new-password" : "current-password"}
          minLength={inscription ? 8 : undefined}
          aide={inscription ? t.comptes.motDePasseAide : undefined}
          required
        />
      ) : null}
      {inscription ? (
        <fieldset className="flex flex-col gap-2">
          <legend className="text-sm font-semibold">Quelle session PSY0 vises-tu ?</legend>
          <p className="text-xs leading-5 text-doux">Choisis une seule session pour afficher automatiquement ton compte à rebours.</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {SESSIONS_PSY0.map((session, index) => (
              <label key={session.date} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-filet bg-carte px-4 py-3 text-base hover:border-bleu">
                <input
                  type="radio"
                  name="sessionPsy0"
                  value={session.date}
                  required={index === 0}
                  defaultChecked={etat.sessionPsy0 === session.date}
                  className="size-5 accent-[var(--bleu)]"
                />
                {session.libelleChoix}
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}
      {inscription ? <JaugeMotivation /> : null}
      {inscription ? (
        <fieldset className="flex flex-col gap-2">
          <legend className="text-sm font-semibold">Visibilité de ton profil</legend>
          <p className="text-xs leading-5 text-doux">Tu pourras changer ce choix dans Profil à tout moment. Privé est sélectionné par défaut.</p>
          <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-filet bg-carte px-4 py-3 text-sm">
            <input type="radio" name="visibiliteProfil" value="prive" defaultChecked className="mt-0.5 size-4 accent-[var(--bleu)]" />
            <span><strong className="block text-encre">Profil privé</strong><span className="text-doux">Seuls tes amis acceptés peuvent voir tes indices.</span></span>
          </label>
          <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-filet bg-carte px-4 py-3 text-sm">
            <input type="radio" name="visibiliteProfil" value="public" className="mt-0.5 size-4 accent-[var(--bleu)]" />
            <span><strong className="block text-encre">Profil public</strong><span className="text-doux">Les membres connectés peuvent trouver ton profil et voir tes indices PSY0, PSY1 et PSY2, ainsi que ton avatar.</span></span>
          </label>
        </fieldset>
      ) : null}
      {inscription ? (
        <fieldset className="flex flex-col gap-2">
          <legend className="text-sm font-semibold">Quel est ton avion de ligne préféré ?</legend>
          <p className="text-xs leading-5 text-doux">C’est un choix personnel, privé, sans effet sur MyCadet.</p>
          <SelectAvionPrefere value={etat.avionPrefere} />
        </fieldset>
      ) : null}
      {champs.includes("nouveauMotDePasse") ? (
        <Champ
          id="motDePasse"
          name="motDePasse"
          type="password"
          label={t.comptes.nouveauMotDePasse}
          autoComplete="new-password"
          minLength={8}
          aide={t.comptes.motDePasseAide}
          required
        />
      ) : null}
      {etat.erreur ? <Message type="erreur">{etat.erreur}</Message> : null}
      <Bouton type="submit" disabled={enCours}>
        {bouton}
      </Bouton>
      {actionGoogle ? (
        <>
          <p className="text-center text-xs text-doux">{t.comptes.ou}</p>
          <Bouton type="submit" formAction={actionGoogle} formNoValidate variante="contour" className="w-full">
            {t.comptes.google}
          </Bouton>
        </>
      ) : null}
    </form>
  );
}

function JaugeMotivation() {
  const [motivation, setMotivation] = useState(50);
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-sm font-semibold">À quel point es-tu motivé·e pour préparer et réussir le concours ?</legend>
      <p className="text-xs leading-5 text-doux">Un repère personnel, privé : cette réponse ne change pas ton programme ni tes résultats.</p>
      <div className="flex flex-col gap-2 rounded-xl border border-filet bg-carte p-4">
        <div className="flex items-center gap-3">
          <input aria-label="Niveau de motivation" type="range" name="motivationPreparation" min="0" max="100" step="1" value={motivation} onChange={(e) => setMotivation(Number(e.target.value))} className="w-full accent-[var(--bleu)]" />
          <output className="w-14 text-right font-semibold tabular-nums" aria-live="polite">{motivation}%</output>
        </div>
        <div className="flex justify-between text-xs text-doux"><span>0 %</span><span>100 %</span></div>
      </div>
    </fieldset>
  );
}
