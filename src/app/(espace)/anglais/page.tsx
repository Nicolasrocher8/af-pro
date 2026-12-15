import type { Metadata } from "next";
import Link from "next/link";
import { BadgePremium } from "@/components/premium";
import { Bouton } from "@/components/ui";
import { sessionDuJour, type Revision } from "@/lib/anglais/vocabulaire";
import { NIVEAUX_ANGLAIS, type NiveauAnglais } from "@/lib/anglais/test";
import { jourParis } from "@/lib/programme/programme";
import { getUtilisateur } from "@/lib/supabase/server";
import { enregistrerObjectif } from "./actions";

export const metadata: Metadata = { title: "Anglais 🇬🇧" };

export default async function Anglais() {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return null;
  const [profil, revisions, dernierTest] = await Promise.all([
    supabase.from("profiles").select("objectif_anglais").eq("id", user.id).maybeSingle(),
    supabase.from("anglais_revisions").select("carte, boite, prochaine_le").eq("user_id", user.id),
    supabase.from("anglais_tests").select("niveau").eq("user_id", user.id).order("fait_le", { ascending: false }).limit(1).maybeSingle(),
  ]);
  const objectif = profil.data?.objectif_anglais ?? "B2";
  const niveau = (dernierTest.data?.niveau as NiveauAnglais | undefined) ?? null;
  const progression = niveau ? ((NIVEAUX_ANGLAIS.indexOf(niveau) + 0.5) / NIVEAUX_ANGLAIS.length) * 100 : 0;
  const positionObjectif = ((NIVEAUX_ANGLAIS.indexOf(objectif as NiveauAnglais) + 0.5) / NIVEAUX_ANGLAIS.length) * 100;
  const session = sessionDuJour((revisions.data ?? []) as Revision[], jourParis(new Date()));
  const aRevoir = session.dues.length;

  const cartes = [
    ["/anglais/test", "Test de niveau", "24 questions, environ 10 minutes", false],
    ["/anglais/vocabulaire", "Vocabulaire aéronautique", aRevoir ? `${aRevoir} mot${aRevoir > 1 ? "s" : ""} à revoir aujourd'hui` : `${session.apprises} mot${session.apprises > 1 ? "s" : ""} bien retenu${session.apprises > 1 ? "s" : ""}`, true],
    ["/anglais/ecoute", "Compréhension orale", "Annonces et témoignages lus à voix haute, avec questions", true],
    ["/anglais/oral", "Expression orale", "Mises en situation, réponse modèle et auto-évaluation", true],
  ] as const;

  return (
    <section className="flex flex-col gap-6">
      <header className="flex flex-col gap-3">
        <h1 className="font-serif text-3xl font-medium leading-tight sm:text-4xl">Anglais 🇬🇧</h1>
        <p className="max-w-prose text-base leading-7 text-doux">
          La PSY0 comprend une épreuve d&apos;anglais renforcé : compréhension orale, écrite et expression orale.{" "}
          <a
            href="https://corporate.airfrance.com/fr/pilote-de-ligne"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs whitespace-nowrap text-vert underline underline-offset-2"
          >
            Source Air France, 11/12/2026
          </a>
        </p>
      </header>

      <section className="anglais-niveau flex flex-col gap-5 rounded-lg border border-filet bg-carte p-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <p className="text-xs font-bold tracking-[.12em] text-bleu uppercase">Progression en anglais</p>
            <p className="text-sm text-doux">{niveau ? "Niveau estimé au dernier test" : "Passe le test pour connaître ton niveau"}</p>
          </div>
          <div className="anglais-niveau__badge" aria-label={`Niveau actuel : ${niveau ?? "à évaluer"}`}>
            {niveau ?? "—"}
          </div>
        </div>
        <div
          className="anglais-progression"
          role="progressbar"
          aria-label="Niveau d’anglais estimé"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progression}
          aria-valuetext={niveau ? `Niveau ${niveau}` : "Niveau à évaluer"}
        >
          <div className="anglais-progression__eau" style={{ width: `${progression}%` }} />
          <span className="anglais-progression__objectif" style={{ left: `${positionObjectif}%` }} aria-hidden="true" />
          {NIVEAUX_ANGLAIS.map((etape) => (
            <span
              key={etape}
              className={`anglais-progression__repere ${etape === niveau ? "anglais-progression__repere--actif" : ""}`}
              style={{ left: `${((NIVEAUX_ANGLAIS.indexOf(etape) + 0.5) / NIVEAUX_ANGLAIS.length) * 100}%` }}
              aria-hidden="true"
            />
          ))}
        </div>
        <div className="anglais-progression__echelle" aria-hidden="true">
          {NIVEAUX_ANGLAIS.map((etape) => (
            <span key={etape} className={etape === niveau ? "anglais-progression__etape anglais-progression__etape--actif" : "anglais-progression__etape"}>{etape}</span>
          ))}
        </div>
        <div className="flex items-center justify-between gap-3 text-xs text-doux">
          <span>{niveau ? `Niveau actuel : ${niveau === "A2" ? "A2 ou moins" : niveau}` : "Niveau actuel : à évaluer"}</span>
          <span className="inline-flex items-center gap-1.5"><span className="anglais-progression__legende" aria-hidden="true" />Objectif {objectif}</span>
        </div>
        {!niveau ? <Link href="/anglais/test" className="w-fit text-sm font-medium text-vert underline underline-offset-2">Faire le test de niveau →</Link> : null}
      </section>

      <form action={enregistrerObjectif} className="flex flex-wrap items-end gap-3 rounded-lg border border-filet bg-carte p-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="objectif" className="text-sm font-medium">Niveau visé</label>
          <select id="objectif" name="objectif" defaultValue={objectif} className="min-h-11 border-0 border-b border-encre bg-transparent px-0 py-2 text-base text-encre outline-none focus:border-vert">
            <option value="B1">B1</option>
            <option value="B2">B2</option>
            <option value="C1">C1</option>
          </select>
        </div>
        <Bouton type="submit" variante="contour">Enregistrer</Bouton>
      </form>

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
