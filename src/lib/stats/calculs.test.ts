import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { lireExport } from "../pilotest/lecteur";
import { mediane, semaineDe, statsEpreuve, statsGlobales, statsParAptitude, statsParEpreuve, type Tentative } from "./calculs";

const t = (stanine: number, jour: number, epreuve = "Billes", scorePct = stanine * 10): Tentative => ({
  epreuve,
  stanine,
  scorePct,
  faiteLe: new Date(Date.UTC(2026, 10, jour, 9)).toISOString(),
});

describe("mediane", () => {
  it("impair, pair, vide", () => {
    expect(mediane([3, 1, 2])).toBe(2);
    expect(mediane([4, 1, 2, 3])).toBe(2.5);
    expect(mediane([])).toBeNull();
  });
});

describe("statsEpreuve", () => {
  it("moins de 5 tentatives : non mesurée, aucune médiane", () => {
    const s = statsEpreuve("Billes", [t(5, 1), t(6, 2), t(7, 3), t(8, 4)]);
    expect(s.mesuree).toBe(false);
    expect(s.mediane5).toBeNull();
    expect(s.tendance).toBe("insuffisant");
    expect(s.meilleureStanine).toBe(8);
  });
  it("médiane des 5 dernières par date, même si la liste arrive dans le désordre", () => {
    const liste = [t(9, 10), t(1, 1), t(2, 2), t(3, 3), t(4, 4), t(5, 5), t(6, 6), t(7, 7), t(8, 8), t(9, 9)];
    const s = statsEpreuve("Billes", liste);
    expect(s.mediane5).toBe(8); // 6,7,8,9,9
    expect(s.medianePrecedente).toBe(3); // 1,2,3,4,5
    expect(s.tendance).toBe("hausse");
    expect(s.derniereStanine).toBe(9);
    expect(s.serie.map((x) => x.stanine)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 9]);
  });
  it("écart inférieur à 1 Stanine : stable", () => {
    const s = statsEpreuve("Billes", [5, 5, 6, 6, 6, 5, 6, 6, 5, 6].map((v, i) => t(v, i + 1)));
    expect(s.tendance).toBe("stable");
  });
  it("ne modifie jamais les Stanines", () => {
    const liste = [t(3, 1), t(7, 2)];
    statsEpreuve("Billes", liste);
    expect(liste.map((x) => x.stanine)).toEqual([3, 7]);
  });
});

describe("statsParAptitude", () => {
  it("moyenne des médianes des seules épreuves mesurées, et épreuves non classées à part", () => {
    const tentatives = [
      ...[6, 6, 6, 6, 6].map((v, i) => t(v, i + 1, "A")),
      ...[8, 8, 8, 8, 8].map((v, i) => t(v, i + 1, "B")),
      ...[1, 1].map((v, i) => t(v, i + 1, "C")),
      ...[4, 4, 4, 4, 4].map((v, i) => t(v, i + 1, "Inconnue")),
    ];
    const ref = [
      { epreuve: "A", aptitudeId: "x" },
      { epreuve: "B", aptitudeId: "x" },
      { epreuve: "C", aptitudeId: "x" },
    ];
    const ep = statsParEpreuve(tentatives, ref);
    const apt = statsParAptitude(ep, [{ id: "x", nom: "X" }, { id: "y", nom: "Y" }]);
    expect(apt[0]).toMatchObject({ niveau: 7, epreuvesMesurees: 2, tentatives: 12 });
    expect(apt[1]).toMatchObject({ niveau: null, tentatives: 0 });
    expect(apt[2]).toMatchObject({ id: "non-classee", epreuves: ["Inconnue"], niveau: null });
  });
});

describe("statsGlobales", () => {
  it("semaines actives sur 8 semaines, heure de Paris", () => {
    expect(semaineDe("2026-12-10T08:00:00Z")).toBe("2026-12-07");
    // Dimanche 23 h 30 à Paris = dimanche 22 h 30 UTC : reste dans la semaine du lundi 30 novembre.
    expect(semaineDe("2026-12-06T22:30:00Z")).toBe("2026-11-30");
    const tentatives = [t(5, 1), t(5, 2), t(5, 20), { ...t(5, 1), faiteLe: "2026-01-05T09:00:00Z" }];
    const g = statsGlobales(tentatives, statsParEpreuve(tentatives, []), new Date("2026-12-11T12:00:00Z"));
    // 1er nov. (dimanche, semaine du 26 oct.), 2 nov. (semaine du 2 nov.), 20 nov. (semaine du 16 nov.) ; janvier est trop ancien
    expect(g.semainesActives8).toBe(3);
    expect(g.tentatives30j).toBe(1);
    expect(g.tentatives).toBe(4);
  });
});

const reel = new URL("../../../donnees-privees/pilotest-2026-12-10.csv", import.meta.url);
describe.skipIf(!existsSync(reel))("export réel", () => {
  it("mêmes chiffres qu'un calcul indépendant", () => {
    const tentatives = lireExport(readFileSync(reel, "utf8")).lues;
    const ep = statsParEpreuve(tentatives, []);
    const trouve = (nom: string) => ep.find((e) => e.epreuve === nom)!;
    expect(ep).toHaveLength(19);
    expect(ep.reduce((s, e) => s + e.tentatives, 0)).toBe(289);
    expect(trouve("Objets 3D")).toMatchObject({ tentatives: 76, meilleureStanine: 9, mediane5: 7, medianePrecedente: 6, tendance: "hausse" });
    expect(trouve("Grilles de calculs")).toMatchObject({ tentatives: 11, mediane5: 1, tendance: "stable" });
    expect(trouve("Anglais présélection cadets Air France")).toMatchObject({ tentatives: 6, mediane5: 2, tendance: "insuffisant" });
    expect(trouve("Culture aéronautique psy0 cadets Air France")).toMatchObject({ tentatives: 23, meilleureStanine: 4, mediane5: 4, tendance: "hausse" });
  });
});
