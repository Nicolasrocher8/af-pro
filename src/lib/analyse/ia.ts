import "server-only";

import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { controler, type ReponseAnalyse } from "./controle";
import type { ResumeAnalyse } from "./resume";

/** Modèle choisi par Nicolas le 11 décembre 2026 (coût ≈ 0,001 $ par analyse). */
export const MODELE = "claude-haiku-5-5";

export const iaConfiguree = () => Boolean(process.env.ANTHROPIC_API_KEY);

const Schema = z.object({
  bilan: z.string(),
  priorites: z.array(z.object({ titre: z.string(), justification: z.string() })),
});

const CONSIGNES = `Tu aides un candidat à organiser son entraînement aux tests Pilotest, en vue des sélections Cadets Air France.
Tu reçois un résumé chiffré, calculé par l'application à partir de ses résultats. Tu rédiges, en français et en le tutoyant :
- "bilan" : 3 à 5 phrases sur où il en est (régularité, épreuves solides, épreuves faibles, évolutions) ;
- "priorites" : 1 à 3 priorités d'entraînement, chacune avec un titre court et une justification appuyée sur les chiffres du résumé.
- Ne transforme pas une stabilité en progrès : si une tendance est stable, dis clairement qu'il n'y a pas de progression mesurée ; si elle baisse, dis que les résultats reculent.
- Distingue clairement hausse, stabilité, baisse et tendance impossible à établir faute d'historique suffisant. Ne cache jamais une baisse derrière une formule encourageante.
- Chaque constat doit correspondre aux tendances fournies dans le résumé. L'application affiche aussi une synthèse déterministe de ces tendances.

Règles impératives :
- Chaque nombre que tu écris doit figurer tel quel dans le résumé. N'invente, n'arrondis et ne calcule aucun nombre (pas de pourcentage, pas de différence, pas de moyenne). Écris les quantités sans chiffre si elles ne sont pas dans le résumé.
- Ne parle jamais de probabilité, de chances de réussite ou de garantie. Les indices PSY0, PSY1 et PSY2 sont des scores d'entraînement, pas des prédictions.
- N'affirme rien sur le déroulement ou les critères des sélections Air France : tu ne les connais pas.
- Une épreuve avec trop peu de données n'est pas jugée : tu peux seulement suggérer d'y faire quelques tentatives de plus.
- Tes conseils renvoient à l'entraînement sur Pilotest ; ne propose ni exercice ni question de test.
- Ton bienveillant et direct, sans culpabiliser ni flatter. Pas de préambule.`;

/** Appelle l'IA et renvoie une réponse qui passe les contrôles, ou une raison d'échec. Deux essais au plus. */
export async function rediger(
  resume: ResumeAnalyse,
  client: Pick<Anthropic, "messages"> = new Anthropic(),
): Promise<{ ok: true; reponse: ReponseAnalyse } | { ok: false; raison: string }> {
  let derniere = "réponse vide";
  for (let essai = 0; essai < 2; essai++) {
    const message = await client.messages.parse({
      model: MODELE,
      max_tokens: 8000,
      system: CONSIGNES,
      output_config: { effort: "low", format: zodOutputFormat(Schema) },
      messages: [{ role: "user", content: `Résumé chiffré (JSON) :\n${JSON.stringify(resume, null, 2)}` }],
    });
    if (message.stop_reason === "refusal") return { ok: false, raison: "refus du modèle" };
    if (message.stop_reason === "max_tokens") {
      derniere = "réponse coupée";
      continue;
    }
    const sortie = message.parsed_output;
    if (!sortie) {
      derniere = "réponse illisible";
      continue;
    }
    const erreurs = controler(sortie, resume);
    if (erreurs.length === 0) return { ok: true, reponse: sortie };
    derniere = erreurs.join(" ; ");
  }
  return { ok: false, raison: derniere };
}
