import type { Metadata } from "next";
import Link from "next/link";
import { Message } from "@/components/ui";
import { textes } from "@/i18n";
import { demanderNouveauMotDePasse } from "../actions";
import { Formulaire } from "../formulaire";

const t = textes();

export const metadata: Metadata = { title: t.comptes.oubliTitre };

export default async function MotDePasseOublie({ searchParams }: PageProps<"/mot-de-passe-oublie">) {
  const { erreur } = await searchParams;
  return (
    <section className="flex flex-col gap-6">
      <h1 className="font-serif text-3xl font-medium">{t.comptes.oubliTitre}</h1>
      {erreur === "navigateur" ? <Message type="erreur">{t.comptes.erreurNavigateur}</Message> : null}
      <Formulaire action={demanderNouveauMotDePasse} bouton={t.comptes.oubliBouton} champs={["email"]} />
      <Link href="/connexion" className="text-sm text-vert underline underline-offset-2">
        {t.comptes.connexionTitre}
      </Link>
    </section>
  );
}
