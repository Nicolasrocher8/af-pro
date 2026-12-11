import type { Metadata } from "next";
import Link from "next/link";
import { BadgePremium } from "@/components/premium";
import { Bouton, Fiabilite } from "@/components/ui";
import { sessionDuJour, type Revision } from "@/lib/anglais/vocabulaire";
import { jourParis } from "@/lib/programme/programme";
import { getUtilisateur } from "@/lib/supabase/server";
import { enregistrerObjectif } from "./actions";

export const metadata: Metadata = { title: "Anglais" };

const jour = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "Europe/Paris" });

export default async function Anglais() {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return null;
  const [test, profil, revisions] = await Promise.all([
    supabase.from("anglais_tests").select("bonnes, total, niveau, fait_le").order("fait_le", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("profiles").select("objectif_anglais").eq("id", user.id).maybeSingle(),
    supabase.from("anglais_revisions").select("carte, boite, prochaine_le"),
  ]);
  const objectif = profil.data?.objectif_anglais ?? "B2";
  const session = sessionDuJour((revisions.data ?? []) as Revision[], jourParis(new Date()));
  const aRevoir = session.dues.length;

  const cartes = [
    ["/anglais/test", "Test de niveau", test.data ? "Repasser le test (24 questions, environ 10 minutes)" : "24 questions, environ 10 minutes", false],
    ["/anglais/vocabulaire", "Vocabulaire aéronautique", aRevoir ? `${aRevoir} mot${aRevoir > 1 ? "s" : ""} à revoir aujourd'hui` : `${session.apprises} mot${session.apprises > 1 ? "s" : ""} bien retenu${session.apprises > 1 ? "s" : ""}`, true],
    ["/anglais/ecoute", "Compréhension orale", "Annonces et témoignages lus à voix haute, avec questions", true],
    ["/anglais/oral", "Expression orale", "Mises en situation, réponse modèle et auto-évaluation", true],
  ] as const;

  return (
    <section className="flex flex-col gap-6">
      <header className="flex flex-col gap-3">
        <h1 className="font-serif text-3xl font-medium leading-tight sm:text-4xl">Anglais</h1>
        <Fiabilite niveau="N1">
          Depuis l&apos;offre 2026, la PSY0 comprend une épreuve d&apos;anglais renforcé qui évalue la compréhension orale, la
          compréhension écrite et l&apos;expression orale.{" "}
          <a href="https://corporate.airfrance.com/fr/pilote-de-ligne" target="_blank" rel="noopener noreferrer" className="text-vert underline underline-offset-2">
            Source : Air France
          </a>
          , consultée le 11 décembre 2026.
        </Fiabilite>
      </header>

      <section className="flex flex-col gap-3 rounded-lg border border-filet bg-carte p-5">
        <h2 className="text-xs font-semibold tracking-wider text-ocre uppercase">Ton niveau estimé</h2>
        {test.data ? (
          <>
            <p className="font-serif text-3xl">{test.data.niveau === "A2" ? "A2 ou moins" : test.data.niveau}</p>
            <p className="text-sm text-doux">
              {test.data.bonnes} bonnes réponses sur {test.data.total}, le {jour.format(new Date(test.data.fait_le))}.
            </p>
          </>
        ) : (
          <p className="text-sm text-doux">Pas encore mesuré : passe le test de niveau.</p>
        )}
        <Fiabilite niveau="N4">
          Estimation d&apos;AF Pro à partir de la grammaire et du vocabulaire, pas une certification. Air France ne publie
          pas de niveau attendu pour les Cadets : l&apos;objectif est le tien.
        </Fiabilite>
        <form action={enregistrerObjectif} className="flex items-end gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="objectif" className="text-sm text-doux">
              Mon objectif
            </label>
            <select
              id="objectif"
              name="objectif"
              defaultValue={objectif}
              className="min-h-11 border-0 border-b border-encre bg-transparent px-0 py-2 text-base text-encre outline-none focus:border-vert"
            >
              <option value="B1">B1</option>
              <option value="B2">B2</option>
              <option value="C1">C1</option>
            </select>
          </div>
          <Bouton type="submit" variante="contour">
            Enregistrer
          </Bouton>
        </form>
      </section>

      <ul className="grid gap-3 sm:grid-cols-2">
        {cartes.map(([href, titre, texte, premium]) => (
          <li key={href}>
            <Link href={href} className="flex h-full flex-col gap-1 rounded-lg border border-filet bg-carte p-4 hover:border-encre">
              <span className="flex flex-wrap items-center gap-2">
                <span className="font-serif text-lg font-medium">{titre}</span>
                {premium ? <BadgePremium /> : null}
              </span>
              <span className="text-sm text-doux">{texte}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
