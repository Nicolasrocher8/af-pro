import Link from "next/link";
import { AVenir } from "@/components/ui";
import { getUtilisateur } from "@/lib/supabase/server";

export default async function Carnet() {
  const { supabase, user } = await getUtilisateur();
  let prenom: string | null = null;
  if (supabase && user) {
    const { data } = await supabase.from("profiles").select("prenom").eq("id", user.id).maybeSingle();
    prenom = data?.prenom ?? null;
  }
  return (
    <>
      <AVenir titre={prenom ? `Bonjour ${prenom}` : "Ton carnet"} phase={3}>
        <p>
          Ici apparaîtront ton indice de préparation, tes échéances avec leur compte à rebours et la séance du jour,
          calculés à partir de tes propres résultats. Tant que rien n&apos;est importé, rien n&apos;est affiché : aucun
          chiffre n&apos;est inventé.
        </p>
      </AVenir>
      <ul className="grid gap-3 sm:grid-cols-2">
        {[
          ["/resultats", "Résultats Pilotest", "Importer tes exports, suivre tes Stanines"],
          ["/programme", "Programme", "Séances de 10 à 25 minutes, adaptées chaque semaine"],
          ["/cours", "Cours", "PSY0, PSY1, PSY2 et culture aéronautique"],
          ["/anglais", "Anglais", "Objectif B1 à C1, conversation et révisions espacées"],
        ].map(([href, titre, texte]) => (
          <li key={href}>
            <Link href={href} className="flex flex-col gap-1 rounded-lg border border-filet bg-carte p-4 hover:border-encre">
              <span className="font-serif text-lg font-medium">{titre}</span>
              <span className="text-sm text-doux">{texte}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
