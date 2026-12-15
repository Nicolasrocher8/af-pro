import { NextResponse } from "next/server";
import { getUtilisateurVerifie } from "@/lib/supabase/server";

// Droit d'accès et de portabilité (RGPD) : toutes les données du candidat, en JSON.
// Les règles RLS garantissent que chaque requête ne renvoie que ses propres lignes.
export async function GET() {
  const { supabase, user } = await getUtilisateurVerifie();
  if (!supabase || !user) return NextResponse.json({ erreur: "Connexion requise." }, { status: 401 });

  const [profil, imports, tentatives, echeances, analyses, seances, signalements, quiz, testsAnglais, revisions, tempsCoursPsy2, abonnement] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase.from("imports").select("*").order("created_at"),
    supabase.from("tentatives").select("*").order("faite_le"),
    supabase.from("echeances").select("*").order("date_cible"),
    supabase.from("analyses").select("*").order("created_at"),
    supabase.from("seances_faites").select("*").order("semaine"),
    supabase.from("signalements").select("id, contenu_id, message, traite, created_at").eq("user_id", user.id).order("created_at"),
    supabase.from("quiz_reponses").select("*").order("repondu_le").limit(100000),
    supabase.from("anglais_tests").select("*").order("fait_le"),
    supabase.from("anglais_revisions").select("*").order("carte"),
    supabase.from("temps_cours_psy2").select("contenu_id, jour, secondes").eq("user_id", user.id).order("jour"),
    supabase.from("abonnements").select("*").eq("user_id", user.id).maybeSingle(),
  ]);
  const erreur = profil.error ?? imports.error ?? tentatives.error ?? echeances.error ?? analyses.error ?? seances.error ?? signalements.error ?? quiz.error ?? testsAnglais.error ?? revisions.error ?? tempsCoursPsy2.error ?? abonnement.error;
  if (erreur) return NextResponse.json({ erreur: "Export impossible pour le moment." }, { status: 500 });

  const contenu = {
    exporte_le: new Date().toISOString(),
    compte: { id: user.id, email: user.email, cree_le: user.created_at },
    profil: profil.data,
    imports: imports.data,
    tentatives: tentatives.data,
    echeances: echeances.data,
    analyses: analyses.data,
    seances_faites: seances.data,
    signalements: signalements.data,
    reponses_quiz: quiz.data,
    tests_anglais: testsAnglais.data,
    revisions_anglais: revisions.data,
    temps_actif_fiches_psy2: tempsCoursPsy2.data,
    abonnement: abonnement.data,
  };
  return new NextResponse(JSON.stringify(contenu, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="af-pro-mes-donnees-${contenu.exporte_le.slice(0, 10)}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
