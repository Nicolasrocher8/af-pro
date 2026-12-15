import { NextResponse } from "next/server";
import { sendNotification, setVapidDetails } from "web-push";
import {
  bornesRecapHebdomadaire,
  construireRecapHebdomadaire,
  formaterTempsHebdomadaire,
  lundiDeSemaineParis,
  type ImportHebdomadaire,
  type TentativeHebdomadaire,
} from "@/lib/stats/recap-hebdomadaire";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const maxDuration = 60;

type Abonnement = {
  id: string;
  user_id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  last_recap_semaine: string | null;
};

async function chargerParPages<T>(charger: (debut: number, fin: number) => PromiseLike<{ data: T[] | null; error: { code: string } | null }>) {
  const lignes: T[] = [];
  for (let debut = 0; ; debut += 1000) {
    const { data, error } = await charger(debut, debut + 999);
    if (error) throw new Error(error.code);
    lignes.push(...(data ?? []));
    if (!data || data.length < 1000) return lignes;
  }
}

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return NextResponse.json({ erreur: "Planification non configurée." }, { status: 503 });
  if (request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ erreur: "Non autorisé." }, { status: 401 });
  }

  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT;
  if (!publicKey || !privateKey || !subject) return NextResponse.json({ erreur: "Envoi push non configuré." }, { status: 503 });

  const semaine = lundiDeSemaineParis(new Date());
  const bornes = bornesRecapHebdomadaire(semaine);
  if (!bornes) return NextResponse.json({ erreur: "Semaine de récapitulatif invalide." }, { status: 500 });

  try {
    setVapidDetails(subject, publicKey, privateKey);
    const admin = getSupabaseAdmin();
    const abonnements = await chargerParPages<Abonnement>((debut, fin) =>
      admin
        .from("notifications_push")
        .select("id, user_id, endpoint, p256dh, auth, last_recap_semaine")
        .or(`last_recap_semaine.is.null,last_recap_semaine.lt.${semaine}`)
        .order("id")
        .range(debut, fin),
    );

    const tentativesParUtilisateur = new Map<string, TentativeHebdomadaire[]>();
    const importsParUtilisateur = new Map<string, ImportHebdomadaire[]>();
    for (const abonnement of abonnements) {
      tentativesParUtilisateur.set(abonnement.user_id, []);
      importsParUtilisateur.set(abonnement.user_id, []);
    }
    const utilisateurs = [...tentativesParUtilisateur.keys()];

    for (let debutIds = 0; debutIds < utilisateurs.length; debutIds += 100) {
      const ids = utilisateurs.slice(debutIds, debutIds + 100);
      const tentatives = await chargerParPages<TentativeHebdomadaire & { user_id: string }>((debut, fin) =>
        admin
          .from("tentatives")
          .select("user_id, epreuve, stanine, faite_le")
          .in("user_id", ids)
          .gte("faite_le", bornes.debutPrecedent)
          .lt("faite_le", bornes.fin)
          .order("faite_le")
          .range(debut, fin),
      );

      for (const tentative of tentatives) {
        tentativesParUtilisateur.get(tentative.user_id)?.push(tentative);
      }

      const imports = await chargerParPages<ImportHebdomadaire & { user_id: string }>((debut, fin) =>
        admin
          .from("imports")
          .select("user_id, created_at")
          .in("user_id", ids)
          .gte("created_at", bornes.debut)
          .lt("created_at", bornes.fin)
          .order("created_at")
          .range(debut, fin),
      );
      for (const imp of imports) {
        importsParUtilisateur.get(imp.user_id)?.push(imp);
      }
    }

    let envoyees = 0;
    let perimees = 0;
    let erreurs = 0;

    for (let debut = 0; debut < abonnements.length; debut += 20) {
      await Promise.all(abonnements.slice(debut, debut + 20).map(async (abonnement) => {
        const { data: reserve, error: erreurReserve } = await admin
          .from("notifications_push")
          .update({ last_recap_semaine: semaine })
          .eq("id", abonnement.id)
          .or(`last_recap_semaine.is.null,last_recap_semaine.lt.${semaine}`)
          .select("id")
          .maybeSingle();
        if (erreurReserve) {
          erreurs += 1;
          return;
        }
        if (!reserve) return;

        const resume = construireRecapHebdomadaire(
          semaine,
          tentativesParUtilisateur.get(abonnement.user_id) ?? [],
          importsParUtilisateur.get(abonnement.user_id) ?? [],
        );
        if (!resume) return;
        const corps = !resume.importRecent
          ? "Pas d’export Pilotest importé cette semaine : ajoute-le pour actualiser ta progression."
          : resume.tentatives === 0
            ? "Aucun test recensé cette semaine. Importe ton export Pilotest pour faire le point."
            : `${formaterTempsHebdomadaire(resume.secondes)} sur Pilotest · ${resume.tentatives} tests · ${resume.epreuvesEnHausse.length} épreuve${resume.epreuvesEnHausse.length > 1 ? "s" : ""} en hausse.`;

        try {
          await sendNotification(
            { endpoint: abonnement.endpoint, keys: { p256dh: abonnement.p256dh, auth: abonnement.auth } },
            JSON.stringify({
              title: "Ton récap de la semaine est prêt ✈️",
              body: corps,
              url: `/resultats/recap?semaine=${semaine}`,
              tag: "af-pro-recap-hebdo",
            }),
            { TTL: 7 * 24 * 60 * 60, urgency: "normal" },
          );
          const { error: erreurMiseAJour } = await admin
            .from("notifications_push")
            .update({ last_sent_at: new Date().toISOString() })
            .eq("id", abonnement.id);
          if (erreurMiseAJour) erreurs += 1;
          envoyees += 1;
        } catch (e) {
          const code = (e as { statusCode?: number }).statusCode;
          if (code === 404 || code === 410) {
            await admin.from("notifications_push").delete().eq("id", abonnement.id);
            perimees += 1;
          } else {
            await admin
              .from("notifications_push")
              .update({ last_recap_semaine: abonnement.last_recap_semaine })
              .eq("id", abonnement.id)
              .eq("last_recap_semaine", semaine);
            erreurs += 1;
          }
        }
      }));
    }

    return NextResponse.json({ envoyees, perimees, erreurs });
  } catch (e) {
    console.error("récap hebdomadaire push", { message: (e as Error).message });
    return NextResponse.json({ erreur: "Envoi du récap hebdomadaire impossible." }, { status: 500 });
  }
}
