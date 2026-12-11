import type { Metadata } from "next";
import Link from "next/link";
import { Bouton, Message } from "@/components/ui";
import { textes } from "@/i18n";
import { fournisseursActifs } from "@/lib/supabase/fournisseurs";
import { continuerAvecGoogle, seConnecter } from "../actions";
import { Formulaire } from "../formulaire";

const t = textes();

export const metadata: Metadata = { title: t.comptes.connexionTitre };

const ERREURS: Record<string, string> = {
  lien: t.comptes.erreurLien,
  google: t.comptes.erreurGenerique,
};

export default async function Connexion({ searchParams }: PageProps<"/connexion">) {
  const { erreur, info } = await searchParams;
  const { google } = await fournisseursActifs();
  return (
    <section className="flex flex-col gap-6">
      <h1 className="font-serif text-3xl font-medium">{t.comptes.connexionTitre}</h1>
      {typeof erreur === "string" && ERREURS[erreur] ? <Message type="erreur">{ERREURS[erreur]}</Message> : null}
      {info === "confirmee" ? <Message>{t.comptes.adresseConfirmee}</Message> : null}
      {google ? (
        <>
          <form action={continuerAvecGoogle}>
            <Bouton type="submit" variante="contour" className="w-full">
              {t.comptes.google}
            </Bouton>
          </form>
          <p className="text-center text-xs text-doux">{t.comptes.ou}</p>
        </>
      ) : null}
      <Formulaire action={seConnecter} bouton={t.comptes.connexionBouton} champs={["email", "motDePasse"]} />
      <div className="flex flex-col gap-2 text-sm">
        <Link href="/mot-de-passe-oublie" className="text-vert underline underline-offset-2">
          {t.comptes.oubli}
        </Link>
        <p>
          {t.comptes.pasDeCompte}{" "}
          <Link href="/inscription" className="text-vert underline underline-offset-2">
            {t.comptes.inscriptionTitre}
          </Link>
        </p>
      </div>
    </section>
  );
}
