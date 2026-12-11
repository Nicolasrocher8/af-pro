import type { Metadata } from "next";
import { textes } from "@/i18n";
import { changerMotDePasse } from "../actions";
import { Formulaire } from "../formulaire";

const t = textes();

export const metadata: Metadata = { title: t.comptes.nouveauTitre };

// Atteinte par le lien « mot de passe oublié » : le candidat est alors connecté pour cette seule opération.
export default function NouveauMotDePasse() {
  return (
    <section className="flex flex-col gap-6">
      <h1 className="font-serif text-3xl font-medium">{t.comptes.nouveauTitre}</h1>
      <Formulaire action={changerMotDePasse} bouton={t.comptes.nouveauBouton} champs={["nouveauMotDePasse"]} />
    </section>
  );
}
