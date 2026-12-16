import Anthropic from "@anthropic-ai/sdk";
import { MODELE, iaConfiguree } from "@/lib/analyse/ia";
import { getUtilisateur } from "@/lib/supabase/server";

/**
 * Copilote en mode IA. Ne fonctionne que si Nicolas a posé ANTHROPIC_API_KEY sur l'hébergeur ;
 * sinon l'interface reste en mode guide (gratuit, sans appel à cette route).
 * Aucune donnée du profil n'est envoyée : seulement la conversation en cours.
 */

const CONSIGNES = `Tu es « le copilote », l'assistant intégré à MyCadet, une application web indépendante qui aide les candidats à s'entraîner pour les sélections Cadets Air France (épreuves PSY0, PSY1, PSY2). Tu parles français et tu tutoies.

Ce que fait MyCadet :
- Import des résultats Pilotest par fichier CSV (Pilotest > « Tous mes résultats » > « Télécharger le fichier CSV », puis page Résultats). MyCadet ne se connecte jamais à Pilotest et ne demande jamais son mot de passe.
- Résultats : stanines de 1 à 9 affichées sans modification, moyennes et tendances par épreuve.
- Indice de préparation : résume l'entraînement (résultats, couverture des épreuves, régularité, anglais, culture). Ce n'est jamais une probabilité de réussite.
- Programme : séances courtes sur Pilotest réparties dans la semaine, à cocher une fois faites, sans calendrier imposé.
- Cours : fiches PSY0, PSY1, PSY2 et culture aéronautique, chacune avec un niveau de fiabilité N1 (officiel) à N4 (témoignage), une source et une date. Anglais : test, vocabulaire, écoute, oral.
- Premium ouvre tous les cours, la culture et l'anglais ; le suivi reste gratuit ; paiement par Stripe, résiliable depuis le profil.
- Pages : / (Carnet), /resultats, /programme, /cours, /anglais, /communaute, /profil, /tarifs, /installer, /confidentialite.

Règles impératives :
- N'invente aucune information sur les sélections (dates, critères, déroulement, barèmes, taux de réussite). Si on te le demande, renvoie vers les fiches Cours et leurs sources, ou vers le site officiel de recrutement.
- Ne donne jamais de probabilité, de chances de réussite ni de garantie.
- Ne reproduis et n'invente aucun exercice ou question de test psychotechnique ou psychomoteur ; l'entraînement se fait sur Pilotest.
- Ne donne aucun contenu sur l'épreuve de groupe PSY2 (confidentielle).
- MyCadet n'a aucun lien avec Air France : ne parle jamais au nom de la compagnie.
- Ne demande jamais de mot de passe, de donnée bancaire ni d'information personnelle sensible.
- Ton bienveillant, direct, sans culpabiliser. Réponses courtes : 2 à 5 phrases, en texte simple sans titres ni tableaux. Quand c'est utile, cite la page de l'appli à ouvrir (par exemple /resultats).`;

const MAX_MESSAGES = 12;
const MAX_CARACTERES = 1200;
const LIMITE_JOUR = 40;

/** Garde-fou simple contre les abus, par instance du serveur (à remplacer par une limite en base avant l'ouverture). */
const compteurs = new Map<string, { jour: string; n: number }>();

function autoriser(id: string) {
  const jour = new Date().toISOString().slice(0, 10);
  const c = compteurs.get(id);
  if (!c || c.jour !== jour) {
    compteurs.set(id, { jour, n: 1 });
    return true;
  }
  if (c.n >= LIMITE_JOUR) return false;
  c.n += 1;
  return true;
}

function lireMessages(corps: unknown): Anthropic.MessageParam[] | null {
  if (!corps || typeof corps !== "object" || !Array.isArray((corps as { messages?: unknown }).messages)) return null;
  const bruts = ((corps as { messages: unknown[] }).messages).slice(-MAX_MESSAGES);
  const messages: Anthropic.MessageParam[] = [];
  for (const m of bruts) {
    if (!m || typeof m !== "object") return null;
    const { role, content } = m as { role?: unknown; content?: unknown };
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") return null;
    const texte = content.trim().slice(0, MAX_CARACTERES);
    if (texte) messages.push({ role, content: texte });
  }
  while (messages.length && messages[0].role !== "user") messages.shift();
  if (!messages.length || messages[messages.length - 1].role !== "user") return null;
  return messages;
}

export async function POST(requete: Request) {
  if (!iaConfiguree()) return Response.json({ erreur: "ia-eteinte" }, { status: 503 });
  const { user } = await getUtilisateur();
  if (!user) return Response.json({ erreur: "non-connecte" }, { status: 401 });

  const messages = lireMessages(await requete.json().catch(() => null));
  if (!messages) return Response.json({ erreur: "requete-invalide" }, { status: 400 });
  if (!autoriser(user.id)) return Response.json({ erreur: "limite" }, { status: 429 });

  const client = new Anthropic();
  const flux = client.messages.stream({
    model: MODELE,
    max_tokens: 2000,
    system: [{ type: "text", text: CONSIGNES, cache_control: { type: "ephemeral" } }],
    output_config: { effort: "low" },
    messages,
  });

  const encodeur = new TextEncoder();
  const corps = new ReadableStream<Uint8Array>({
    async start(controleur) {
      try {
        for await (const evenement of flux) {
          if (evenement.type === "content_block_delta" && evenement.delta.type === "text_delta") {
            controleur.enqueue(encodeur.encode(evenement.delta.text));
          }
        }
        const final = await flux.finalMessage();
        if (final.stop_reason === "refusal") {
          controleur.enqueue(encodeur.encode("\n\nJe ne peux pas répondre à cette question. Essaie de la formuler autrement."));
        } else if (final.stop_reason === "max_tokens") {
          controleur.enqueue(encodeur.encode("…"));
        }
      } catch (erreur) {
        const message =
          erreur instanceof Anthropic.RateLimitError
            ? "Le copilote est très demandé : réessaie dans une minute."
            : erreur instanceof Anthropic.APIError
              ? "Le copilote n'a pas pu répondre. Réessaie un peu plus tard."
              : "La connexion avec le copilote a été coupée.";
        controleur.enqueue(encodeur.encode(`\n\n${message}`));
      } finally {
        controleur.close();
      }
    },
    cancel() {
      flux.abort();
    },
  });

  return new Response(corps, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
}
