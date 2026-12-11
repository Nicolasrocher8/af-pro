/**
 * Garde-fous sur la réponse de l'IA (cahier des charges) : elle ne cite que des nombres présents
 * dans le résumé, ne parle jamais de probabilité ou de chances de réussite, et donne au plus 3 priorités.
 */
import type { ResumeAnalyse } from "./resume";

export type ReponseAnalyse = {
  bilan: string;
  priorites: { titre: string; justification: string }[];
};

const NOMBRE = /\d+(?:[.,]\d+)?/g;
const norme = (n: string) => String(Number(n.replace(",", ".")));

/** Tous les nombres qui apparaissent dans le résumé (valeurs, noms d'épreuves, dates). */
export function nombresAutorises(resume: ResumeAnalyse): Set<string> {
  const s = new Set<string>();
  for (const m of JSON.stringify(resume).matchAll(NOMBRE)) s.add(norme(m[0]));
  // Une date « 2026-12-10 » peut s'écrire « 10 décembre 2026 » : ses morceaux sont déjà dans la liste.
  return s;
}

const INTERDITS = [
  /probabilit/i,
  /chances? de (réussite|réussir|succès|être (pris|admis|retenu|sélectionné))/i,
  /\b\d+\s*%\s*de chances/i,
  /garanti/i,
];

export function controler(reponse: ReponseAnalyse, resume: ResumeAnalyse): string[] {
  const erreurs: string[] = [];
  if (!reponse.bilan.trim()) erreurs.push("bilan vide");
  if (reponse.priorites.length > 3) erreurs.push("plus de 3 priorités");
  const autorises = nombresAutorises(resume);
  const textes = [reponse.bilan, ...reponse.priorites.flatMap((p) => [p.titre, p.justification])];
  for (const t of textes) {
    for (const m of t.matchAll(NOMBRE)) {
      if (!autorises.has(norme(m[0]))) erreurs.push(`nombre absent du résumé : ${m[0]}`);
    }
    for (const r of INTERDITS) if (r.test(t)) erreurs.push(`formulation interdite : ${r.source}`);
  }
  return erreurs;
}
