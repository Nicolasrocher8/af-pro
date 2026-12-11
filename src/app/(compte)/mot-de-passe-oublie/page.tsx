import type { Metadata } from "next";
import Link from "next/link";
import { textes } from "@/i18n";
import { demanderNouveauMotDePasse } from "../actions";
import { Formulaire } from "../formulaire";

const t = textes();

export const metadata: Metadata = { title: t.comptes.oubliTitre };

export default function MotDePasseOublie() {
  return (
    <section className="flex flex-col gap-6">
      <h1 className="font-serif text-3xl font-medium">{t.comptes.oubliTitre}</h1>
      <Formulaire action={demanderNouveauMotDePasse} bouton={t.comptes.oubliBouton} champs={["email"]} />
      <Link href="/connexion" className="text-sm text-vert underline underline-offset-2">
        {t.comptes.connexionTitre}
      </Link>
    </section>
  );
}
