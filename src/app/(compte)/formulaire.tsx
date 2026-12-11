"use client";

import { useActionState } from "react";
import { Bouton, Champ, Message } from "@/components/ui";
import { textes } from "@/i18n";
import type { Etat } from "./actions";

const t = textes();

type Props = {
  action: (etat: Etat, f: FormData) => Promise<Etat>;
  bouton: string;
  champs: ("email" | "motDePasse" | "nouveauMotDePasse")[];
  inscription?: boolean;
};

export function Formulaire({ action, bouton, champs, inscription }: Props) {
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
    </form>
  );
}
