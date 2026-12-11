import { TZDate } from "@date-fns/tz";

/**
 * Lecture des exports Pilotest.
 *
 * Format CSV observé sur deux exports réels d'un même compte (décembre 2026) :
 *   test,score,stanine,at
 *   (ligne vide)
 *   \tPair ou impair,17%,2,dimanche 07 Décembre 2025 16h52
 * Nom de l'épreuve précédé d'une tabulation, score en %, Stanine de 1 à 9,
 * date en français à l'heure de Paris, à la minute. Lignes non triées, BOM possible.
 * Ce format n'est pas garanti pour tous les comptes : tout écart est signalé, jamais deviné.
 *
 * Aucun export JSON réel n'a encore été examiné : un fichier JSON est refusé avec un message clair.
 */

export const FORMAT_CSV = "pilotest-csv-v1";

export type TentativeLue = {
  epreuve: string;
  scorePct: number;
  /** Stanine fournie par Pilotest, conservée telle quelle. */
  stanine: number;
  /** Instant de la tentative en UTC (ISO 8601). */
  faiteLe: string;
  /** Date telle qu'écrite dans le fichier. */
  dateTexte: string;
  /** Numéro de ligne dans le fichier (1 = en-tête). */
  ligne: number;
  /** Ligne d'origine, sans retour à la ligne. */
  brut: string;
};

export type Rejet = { ligne: number; raison: string; texte: string };

export type ResultatLecture = {
  format: typeof FORMAT_CSV;
  lues: TentativeLue[];
  rejets: Rejet[];
  /** Lignes identiques à une ligne précédente du même fichier : conservées, mais signalées. */
  identiquesDansFichier: number;
};

export class FormatNonReconnu extends Error {}

const MOIS: Record<string, number> = {
  janvier: 1,
  fevrier: 2,
  mars: 3,
  avril: 4,
  mai: 5,
  juin: 6,
  juillet: 7,
  aout: 8,
  septembre: 9,
  octobre: 10,
  novembre: 11,
  decembre: 12,
};

const sansAccents = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** « dimanche 07 Décembre 2025 12h47 » (heure de Paris) → instant ISO en UTC, ou null si illisible. */
export function lireDate(texte: string, fuseau = "Europe/Paris"): string | null {
  const m = texte.trim().match(/^(?:\S+\s+)?(\d{1,2})\s+(\S+)\s+(\d{4})\s+(\d{1,2})\s*h\s*(\d{2})$/i);
  if (!m) return null;
  const [, j, nomMois, a, h, min] = m;
  const mois = MOIS[sansAccents(nomMois)];
  const jour = Number(j);
  const heure = Number(h);
  const minute = Number(min);
  if (!mois || jour < 1 || jour > 31 || heure > 23 || minute > 59) return null;
  const d = new TZDate(Number(a), mois - 1, jour, heure, minute, fuseau);
  if (d.getDate() !== jour) return null; // 31 février, par exemple
  return new Date(d.getTime()).toISOString();
}

/** Identité d'une tentative : épreuve, instant à la minute, score, Stanine. */
export const cleTentative = (t: Pick<TentativeLue, "epreuve" | "faiteLe" | "scorePct" | "stanine">) =>
  `${t.epreuve}|${t.faiteLe.slice(0, 16)}|${t.scorePct}|${t.stanine}`;

function ressembleAJson(texte: string) {
  const debut = texte.trimStart()[0];
  if (debut !== "{" && debut !== "[") return false;
  try {
    JSON.parse(texte);
    return true;
  } catch {
    return false;
  }
}

export function lireExport(texteBrut: string, fuseau = "Europe/Paris"): ResultatLecture {
  const texte = texteBrut.replace(/^﻿/, "");
  if (ressembleAJson(texte)) {
    throw new FormatNonReconnu(
      "Les exports JSON de Pilotest ne sont pas encore pris en charge : aucun export JSON réel n'a pu être examiné. Importe l'export CSV.",
    );
  }
  const lignes = texte.split(/\r?\n/);
  const iEntete = lignes.findIndex((l) => l.trim() !== "");
  const entete = iEntete < 0 ? "" : lignes[iEntete].trim().toLowerCase().replace(/\s/g, "");
  if (entete !== "test,score,stanine,at") {
    throw new FormatNonReconnu(
      "Ce fichier ne ressemble pas à un export Pilotest : la première ligne doit être « test,score,stanine,at ».",
    );
  }

  const lues: TentativeLue[] = [];
  const rejets: Rejet[] = [];
  const vues = new Set<string>();
  let identiquesDansFichier = 0;

  for (let i = iEntete + 1; i < lignes.length; i++) {
    const brut = lignes[i];
    if (brut.trim() === "") continue;
    const numero = i + 1;
    const parties = brut.split(",");
    if (parties.length < 4) {
      rejets.push({ ligne: numero, raison: "colonnes manquantes", texte: brut.trim() });
      continue;
    }
    // Le nom d'une épreuve peut contenir une virgule : les trois dernières colonnes se lisent depuis la fin.
    const dateTexte = parties.pop()!.trim();
    const stanineTxt = parties.pop()!.trim();
    const scoreTxt = parties.pop()!.trim();
    const epreuve = parties.join(",").replace(/^\t+/, "").trim();

    const score = scoreTxt.match(/^(\d{1,3}(?:[.,]\d+)?)\s*%?$/);
    const scoreNombre = score ? Number(score[1].replace(",", ".")) : NaN;
    const stanine = /^\d$/.test(stanineTxt) ? Number(stanineTxt) : NaN;
    const faiteLe = lireDate(dateTexte, fuseau);
    const raison = !epreuve
      ? "nom d'épreuve vide"
      : epreuve.length > 120
        ? "nom d'épreuve trop long"
        : !(scoreNombre >= 0 && scoreNombre <= 100)
          ? `score illisible (« ${scoreTxt} »)`
          : !(stanine >= 1 && stanine <= 9)
            ? `Stanine illisible (« ${stanineTxt} »)`
            : !faiteLe
              ? `date illisible (« ${dateTexte} »)`
              : null;
    if (raison) {
      rejets.push({ ligne: numero, raison, texte: brut.trim() });
      continue;
    }
    const lue: TentativeLue = {
      epreuve,
      scorePct: Math.round(scoreNombre),
      stanine,
      faiteLe: faiteLe!,
      dateTexte,
      ligne: numero,
      brut: brut.replace(/\r$/, ""),
    };
    const cle = cleTentative(lue);
    if (vues.has(cle)) identiquesDansFichier++;
    vues.add(cle);
    lues.push(lue);
  }
  return { format: FORMAT_CSV, lues, rejets, identiquesDansFichier };
}

/**
 * Sépare les tentatives d'un fichier entre nouvelles et déjà importées.
 * Les exports Pilotest reprennent tout l'historique : une ligne déjà en base n'est ni ajoutée ni supprimée.
 * Le compte se fait par occurrence : si une tentative identique figure deux fois dans le fichier
 * et une seule fois en base, la seconde est nouvelle. Rien n'est jamais fusionné ni effacé.
 */
export function classerPourImport(lues: TentativeLue[], clesEnBase: Iterable<string>) {
  const restantes = new Map<string, number>();
  for (const cle of clesEnBase) restantes.set(cle, (restantes.get(cle) ?? 0) + 1);
  const nouvelles: TentativeLue[] = [];
  const dejaImportees: TentativeLue[] = [];
  for (const t of lues) {
    const cle = cleTentative(t);
    const n = restantes.get(cle) ?? 0;
    if (n > 0) {
      restantes.set(cle, n - 1);
      dejaImportees.push(t);
    } else {
      nouvelles.push(t);
    }
  }
  return { nouvelles, dejaImportees };
}
