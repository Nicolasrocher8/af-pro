import { NextResponse } from "next/server";
import { sendNotification, setVapidDetails } from "web-push";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const maxDuration = 60;

const MESSAGES = [
  "Petit rappel : quelques minutes de Pilotest aujourd’hui, et tu relances la machine.",
  "Ça fait quelques jours sans entraînement. Tes résultats t’attendent dans MyCadet.",
  "Une petite séance aujourd’hui ? Même courte, elle compte.",
  "Envie de retrouver ton rythme ? Jette un œil à tes derniers résultats.",
  "Ton prochain progrès commence peut-être par un test de quelques minutes.",
  "Pas besoin d’y passer longtemps : une séance rapide pour reprendre ?",
  "Tes scores sont toujours là. Prêt à voir où tu en es ?",
  "Un petit entraînement aujourd’hui peut remettre ta routine en route.",
  "Ça te dit une courte séance Pilotest ? MyCadet garde ta progression au chaud.",
  "Trois jours ont filé. Une séance courte et tu repars du bon pied.",
  "Quand tu as un moment, viens revoir tes résultats et choisir ta prochaine séance.",
  "Quelques minutes de pratique aujourd’hui, c’est déjà une belle reprise.",
];

type Rappel = { id: string; endpoint: string; p256dh: string; auth: string; message_index: number };

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return NextResponse.json({ erreur: "Planification non configurée." }, { status: 503 });
  if (request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ erreur: "Non autorisé." }, { status: 401 });
  }

  const heureParis = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Paris", weekday: "short", hour: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date())
      .map((part) => [part.type, part.value]),
  );
  if (heureParis.weekday === "Sun" && Number(heureParis.hour) >= 18) {
    return NextResponse.json({ envoyes: 0, raison: "Le récap hebdomadaire remplace le rappel du dimanche soir." });
  }

  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT;
  if (!publicKey || !privateKey || !subject) return NextResponse.json({ erreur: "Envoi push non configuré." }, { status: 503 });

  try {
    setVapidDetails(subject, publicKey, privateKey);
    const admin = getSupabaseAdmin();
    const { data, error } = await admin.rpc("rappels_push_a_envoyer");
    if (error) {
      console.error("rappels_push_a_envoyer", { code: error.code });
      return NextResponse.json({ erreur: "Lecture des rappels impossible." }, { status: 500 });
    }

    const rappels = (data ?? []) as Rappel[];
    let envoyes = 0;
    let perimes = 0;
    let erreurs = 0;

    for (let debut = 0; debut < rappels.length; debut += 20) {
      await Promise.all(rappels.slice(debut, debut + 20).map(async (rappel) => {
        const index = rappel.message_index % MESSAGES.length;
        try {
          await sendNotification(
            { endpoint: rappel.endpoint, keys: { p256dh: rappel.p256dh, auth: rappel.auth } },
            JSON.stringify({ title: "MyCadet", body: MESSAGES[index], url: "/resultats" }),
            { TTL: 3600, urgency: "normal" },
          );
          const { error: updateError } = await admin.from("notifications_push").update({
            last_sent_at: new Date().toISOString(),
            message_index: (index + 1) % MESSAGES.length,
          }).eq("id", rappel.id);
          if (updateError) erreurs += 1;
          else envoyes += 1;
        } catch (e) {
          const code = (e as { statusCode?: number }).statusCode;
          if (code === 404 || code === 410) {
            await admin.from("notifications_push").delete().eq("id", rappel.id);
            perimes += 1;
          } else {
            erreurs += 1;
          }
        }
      }));
    }

    return NextResponse.json({ envoyes, perimes, erreurs });
  } catch (e) {
    console.error("notifications push", { message: (e as Error).message });
    return NextResponse.json({ erreur: "Envoi des rappels impossible." }, { status: 500 });
  }
}
