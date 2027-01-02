import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { RetourCours } from "@/components/fiches";
import { TexteRiche } from "@/components/texte-riche";
import { BadgePremium, InvitationPremium } from "@/components/premium";
import { PastilleFiabilite } from "@/components/ui";
import { MarquerCoursTermine } from "@/components/progression-cours";
import { estAdmin, ficheParSlug } from "@/lib/contenus/donnees";
import { Signalement } from "./signalement";
import { SuiviTempsPsy2 } from "./suivi-temps";

const jour = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "UTC" });
const date = (iso: string) => jour.format(new Date(`${iso}T00:00:00Z`));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const fiche = await ficheParSlug((await params).slug);
  return { title: fiche?.titre ?? "Fiche" };
}

export default async function PageFiche({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [fiche, admin] = await Promise.all([ficheParSlug(slug), estAdmin()]);
  if (!fiche) notFound();
  if (fiche.rubrique === "anglais") redirect("/cours");
  return (
    <article className="flex flex-col gap-6">
      <header className="flex flex-col gap-3">
        <RetourCours />
        <h1 className="font-serif text-3xl font-medium leading-tight sm:text-4xl">{fiche.titre}</h1>
        {fiche.premium ? <BadgePremium /> : null}
        {fiche.publie ? null : <p className="text-xs font-semibold tracking-wider text-ocre uppercase">Brouillon : visible des administrateurs seulement</p>}
        <PastilleFiabilite niveau={fiche.niveau_fiabilite} />
      </header>

      {fiche.rubrique === "psy2" && fiche.publie && fiche.corps !== null ? <SuiviTempsPsy2 contenuId={fiche.id} /> : null}

      {fiche.corps !== null ? (
        <TexteRiche corps={fiche.corps} />
      ) : (
        <>
          {fiche.resume ? <p className="max-w-prose text-base leading-7">{fiche.resume}</p> : null}
          <InvitationPremium>Cette fiche fait partie de Premium.</InvitationPremium>
        </>
      )}

      {fiche.aptitude_id ? (
        <p className="text-sm">
          <Link href="/resultats" className="text-vert underline underline-offset-2">
            Voir tes résultats Pilotest par aptitude
          </Link>
        </p>
      ) : null}

      <footer className="flex flex-col gap-3 border-t border-filet pt-4 text-sm">
        {fiche.sources.length ? (
          <div className="flex flex-col gap-1.5">
            <h2 className="font-semibold">Sources</h2>
            <ul className="flex flex-col gap-1">
              {fiche.sources.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-vert underline underline-offset-2">
                    {s.nom}
                  </a>
                  <span className="text-doux"> · consultée le {date(s.consulte_le)}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <p className="text-xs text-doux">
          Publiée le {date(fiche.publie_le)} · vérifiée le {date(fiche.verifie_le)}
        </p>
        <Signalement contenuId={fiche.id} />
        {admin ? (
          <Link href={`/admin/contenus/editer?id=${fiche.id}`} className="text-sm text-vert underline underline-offset-2">
            Modifier cette fiche
          </Link>
        ) : null}
      </footer>
      {fiche.publie && fiche.corps !== null && (fiche.rubrique === "psy2" || fiche.rubrique === "culture") ? (
        <MarquerCoursTermine theme={fiche.rubrique} slug={fiche.slug} />
      ) : null}
    </article>
  );
}
