import { describe, expect, it } from "vitest";
import { ECOUTES, SITUATIONS } from "./pratique";
import { corrigerTest, QUESTIONS_TEST, questionsSansReponse, valeurAnglais } from "./test";
import { apresReponse, CARTES, sessionDuJour } from "./vocabulaire";

const toutJuste = Object.fromEntries(QUESTIONS_TEST.map((q) => [q.id, q.bonne]));
const justesJusqua = (niveaux: string[]) =>
  Object.fromEntries(QUESTIONS_TEST.map((q) => [q.id, niveaux.includes(q.niveau) ? q.bonne : (q.bonne + 1) % q.choix.length]));

describe("test de niveau", () => {
  it("24 questions, 6 par niveau, ids uniques, bonne réponse valide", () => {
    expect(QUESTIONS_TEST).toHaveLength(24);
    expect(new Set(QUESTIONS_TEST.map((q) => q.id)).size).toBe(24);
    for (const n of ["A2", "B1", "B2", "C1"]) expect(QUESTIONS_TEST.filter((q) => q.niveau === n)).toHaveLength(6);
    for (const q of QUESTIONS_TEST) expect(q.bonne).toBeLessThan(q.choix.length);
  });
  it("n'envoie pas les bonnes réponses au navigateur", () => {
    expect(JSON.stringify(questionsSansReponse())).not.toContain("bonne");
  });
  it("estime le niveau par paliers", () => {
    expect(corrigerTest(toutJuste)).toMatchObject({ bonnes: 24, niveau: "C1" });
    expect(corrigerTest({}).niveau).toBe("A2");
    expect(corrigerTest(justesJusqua(["A2", "B1"])).niveau).toBe("B1");
    expect(corrigerTest(justesJusqua(["A2", "B1", "C1"])).niveau).toBe("B1"); // pas de saut de palier
  });
  it("composante de l'indice rapportée à l'objectif", () => {
    expect(valeurAnglais("B2", "B2")).toBe(100);
    expect(valeurAnglais("C1", "B2")).toBe(100);
    expect(valeurAnglais("B1", "C1")).toBe(50);
    expect(valeurAnglais("A2", "B2")).toBe(33);
  });
});

describe("vocabulaire", () => {
  it("ids uniques", () => {
    expect(new Set(CARTES.map((c) => c.id)).size).toBe(CARTES.length);
  });
  it("su : boîte suivante ; pas su : boîte 1, demain", () => {
    expect(apresReponse(null, true, "2026-12-11")).toEqual({ boite: 1, prochaine_le: "2026-12-12" });
    expect(apresReponse(3, true, "2026-12-11")).toEqual({ boite: 4, prochaine_le: "2026-12-19" });
    expect(apresReponse(6, true, "2026-12-11")).toEqual({ boite: 6, prochaine_le: "2027-01-12" });
    expect(apresReponse(5, false, "2026-12-11")).toEqual({ boite: 1, prochaine_le: "2026-12-12" });
  });
  it("session : cartes dues, puis 10 nouvelles au plus", () => {
    const s = sessionDuJour(
      [
        { carte: "runway", boite: 2, prochaine_le: "2026-12-11" },
        { carte: "taxiway", boite: 4, prochaine_le: "2026-12-20" },
      ],
      "2026-12-11",
    );
    expect(s.dues.map((c) => c.id)).toEqual(["runway"]);
    expect(s.nouvelles).toHaveLength(10);
    expect(s.nouvelles.map((c) => c.id)).not.toContain("taxiway");
    expect(s.apprises).toBe(1);
  });
});

describe("écoute et oral", () => {
  it("chaque question d'écoute a une bonne réponse valide", () => {
    for (const e of ECOUTES) for (const q of e.questions) expect(q.bonne).toBeLessThan(q.choix.length);
    expect(new Set(SITUATIONS.map((s) => s.id)).size).toBe(SITUATIONS.length);
  });
});
