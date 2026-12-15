import type { Metadata } from "next";
import Link from "next/link";
import { Message } from "@/components/ui";
import { textes } from "@/i18n";
import { fournisseursActifs } from "@/lib/supabase/fournisseurs";
import { continuerAvecGoogleInscription, creerCompte } from "../actions";
import { Formulaire } from "../formulaire";

const t = textes();

export const metadata: Metadata = { title: t.comptes.inscriptionTitre };

export default async function Inscription({ searchParams }: PageProps<"/inscription">) {
  const { erreur } = await searchParams;
  const { google } = await fournisseursActifs();
  return (
    <section className="flex flex-col gap-6">
      <h1 className="font-serif text-3xl font-medium">{t.comptes.inscriptionTitre}</h1>
      {erreur === "session" ? <Message type="erreur">Choisis la session PSY0 qui t&apos;intéresse.</Message> : null}
      <Formulaire
        action={creerCompte}
        bouton={t.comptes.inscriptionBouton}
        champs={["email", "motDePasse"]}
        inscription
        actionGoogle={google ? continuerAvecGoogleInscription : undefined}
      />
      <p className="text-xs leading-5 text-doux">{t.comptes.consentement}</p>
      <p className="text-sm">
        {t.comptes.dejaUnCompte}{" "}
        <Link href="/connexion" className="text-vert underline underline-offset-2">
          {t.comptes.connexionTitre}
        </Link>
      </p>
    </section>
  );
}
