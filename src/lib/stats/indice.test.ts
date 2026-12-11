import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { lireExport } from "../pilotest/lecteur";
import { statsGlobales, statsParAptitude, statsParEpreuve, type Tentative } from "./calculs";
import { calculerIndice, stanineEnPourcent } from "./indice";

const MAINTENANT = new Date("2026-12-11T12:00:00Z");
const t = (epreuve: string, stanine: number, joursAvant: number): Tentative => ({
  epreuve,
  stanine,
  scorePct: 50,
  faiteLe: new Date(MAINTENANT.getTime() - joursAvant * 86400000).toISOString(),
});
const aptitudes = [
  { id: "a", nom: "A" },
  { id: "b", nom: "B" },
];
const ref = [
  { epreuve: "E1", aptitudeId: "a" },
  { epreuve: "E2", aptitudeId: "b" },
];

function indicePour(tentatives: Tentative[]) {
  const ep = statsParEpreuve(tentatives, ref);
  return calculerIndice(ep, statsParAptitude(ep, aptitudes), statsGlobales(tentatives, ep, MAINTENANT), tentatives, MAINTENANT);
}

describe("indice de préparation", () => {
  it("conversion des Stanines", () => {
    expect(stanineEnPourcent(1)).toBe(0);
    expect(stanineEnPourcent(5)).toBe(50);
    expect(stanineEnPourcent(9)).toBe(100);
  });

  it("sans aucune donnée : non mesuré, jamais zéro", () => {
    const i = indicePour([]);
    expect(i.valeur).toBeNull();
    expect(i.partMesuree).toBe(0);
    expect(i.composantes.every((c) => c.valeur === null)).toBe(true);
  });

  it("anglais et culture aéro restent non mesurés, les poids sont ramenés sur 80 %", () => {
    // E1 : 5 tentatives à 9 sur la semaine en cours ; E2 jamais travaillée.
    const i = indicePour([9, 9, 9, 9, 9].map((s, k) => t("E1", s, k * 0.1)));
    const c = Object.fromEntries(i.composantes.map((x) => [x.id, x.valeur]));
    expect(c).toEqual({ pilotest: 100, couverture: 50, regularite: 13, anglais: null, culture: null });
    expect(i.partMesuree).toBe(80);
    // (100 × 50 + 50 × 15 + 13 × 15) / 80 = 74,3 → 74
    expect(i.valeur).toBe(74);
  });

  it("épreuve sous le seuil : ne compte pas dans le niveau Pilotest", () => {
    const i = indicePour([...[5, 5, 5, 5, 5].map((s, k) => t("E1", s, k)), t("E2", 1, 1), t("E2", 1, 2)]);
    expect(i.composantes[0].valeur).toBe(50);
  });

  it("couverture : 3 tentatives sur 60 jours, pas plus ancien", () => {
    const i = indicePour([t("E1", 5, 1), t("E1", 5, 2), t("E1", 5, 3), t("E2", 5, 70), t("E2", 5, 80), t("E2", 5, 90)]);
    expect(i.composantes.find((c) => c.id === "couverture")!.valeur).toBe(50);
  });
});

const reel = new URL("../../../donnees-privees/pilotest-2026-12-10.csv", import.meta.url);
describe.skipIf(!existsSync(reel))("export réel", () => {
  it("donne un indice entre 0 et 100, sur 80 % du calcul", () => {
    const tentatives = lireExport(readFileSync(reel, "utf8")).lues;
    const ep = statsParEpreuve(tentatives, []);
    const i = calculerIndice(ep, statsParAptitude(ep, []), statsGlobales(tentatives, ep, MAINTENANT), tentatives, MAINTENANT);
    expect(i.valeur).toBeGreaterThanOrEqual(0);
    expect(i.valeur).toBeLessThanOrEqual(100);
    // Sans référentiel, la couverture n'est pas mesurable : 50 + 15 = 65 %.
    expect(i.partMesuree).toBe(65);
  });
  it("culture aéro : mesurée à partir de 10 réponses de quiz", () => {
    const vide = calculerIndice([], [], statsGlobales([], [], MAINTENANT), [], MAINTENANT, { culture: { bonnes: 7, total: 9 } });
    expect(vide.composantes.find((c) => c.id === "culture")?.valeur).toBeNull();
    const i = calculerIndice([], [], statsGlobales([], [], MAINTENANT), [], MAINTENANT, { culture: { bonnes: 8, total: 10 } });
    expect(i.composantes.find((c) => c.id === "culture")?.valeur).toBe(80);
    expect(i.partMesuree).toBe(10);
    expect(i.valeur).toBe(80);
  });
  it("anglais : niveau estimé rapporté à l'objectif", () => {
    const i = calculerIndice([], [], statsGlobales([], [], MAINTENANT), [], MAINTENANT, { anglais: { niveau: "B1", objectif: "C1" } });
    expect(i.composantes.find((c) => c.id === "anglais")?.valeur).toBe(50);
    expect(i.partMesuree).toBe(10);
  });
});
