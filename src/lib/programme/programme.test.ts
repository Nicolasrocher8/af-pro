import { describe, expect, it } from "vitest";
import type { StatsEpreuve } from "../stats/calculs";
import { decomposer, depuisChampParis, prochaine, validerEcheance, versChampParis } from "./echeances";
import { construireProgramme, lundiDe } from "./programme";

const ep = (epreuve: string, aptitudeId: string, mediane5: number | null, tendance: StatsEpreuve["tendance"] = "stable", tentatives = 12) =>
  ({ epreuve, aptitudeId, tentatives, mediane5, tendance }) as StatsEpreuve;

const epreuves = [
  ep("Grilles", "calcul", 1),
  ep("Objets 3D", "spatial", 7, "hausse"),
  ep("Memory", "memoire", 5, "baisse"),
  ep("Billes", "attention", 6),
  ep("Mémoire I", "memoire", null, "insuffisant", 3),
];
const decouvrir = [{ epreuve: "Anglais", aptitudeId: "anglais", aptitude: "Anglais" }];
const reglages = { seancesParSemaine: 4, minutesParSeance: 15 };

describe("programme de la semaine", () => {
  it("semaine du lundi au dimanche", () => {
    expect(lundiDe("2026-12-11")).toBe("2026-12-07"); // vendredi → lundi
    expect(lundiDe("2026-12-13")).toBe("2026-12-07"); // dimanche
    expect(lundiDe("2026-12-14")).toBe("2026-12-14");
  });

  it("le nombre et la durée demandés, des épreuves différentes dans chaque séance", () => {
    const p = construireProgramme(epreuves, decouvrir, reglages, new Set(), "2026-12-07");
    expect(p.seances).toHaveLength(4);
    for (const s of p.seances) {
      expect(s.minutes).toBe(15);
      expect(s.epreuves).toHaveLength(2);
      expect(new Set(s.epreuves.map((e) => e.nom)).size).toBe(2);
    }
    expect(construireProgramme(epreuves, decouvrir, { seancesParSemaine: 3, minutesParSeance: 25 }, new Set(), "2026-12-07").seances[0].epreuves).toHaveLength(3);
  });

  it("les plus grands besoins d'abord, et l'aptitude pas encore travaillée est proposée", () => {
    const p = construireProgramme(epreuves, decouvrir, reglages, new Set(), "2026-12-07");
    const tout = p.seances.flatMap((s) => s.epreuves.map((e) => e.nom));
    expect(p.seances.map((s) => s.epreuves.map((e) => e.nom))).toEqual([
      ["Grilles", "Anglais"],
      ["Memory", "Billes"],
      ["Grilles", "Objets 3D"],
      ["Memory", "Mémoire I"],
    ]);
    expect(tout).toContain("Anglais");
    expect(new Set(p.seances.map((s) => s.epreuves.map((e) => e.nom).join())).size).toBe(4); // aucune séance en double
  });

  it("étale les séances sur la semaine, puis repropose les séances sautées à partir d'aujourd'hui", () => {
    const lundi = construireProgramme(epreuves, decouvrir, reglages, new Set(), "2026-12-07");
    expect(lundi.seances.map((s) => s.jour)).toEqual(["2026-12-07", "2026-12-09", "2026-12-11", "2026-12-13"]);
    // Jeudi, seule la séance 1 a été faite : les 3 autres sont reproposées jeudi, samedi, dimanche.
    const jeudi = construireProgramme(epreuves, decouvrir, reglages, new Set([1]), "2026-12-10");
    expect(jeudi.seances.map((s) => [s.faite, s.jour])).toEqual([
      [true, "2026-12-07"],
      [false, "2026-12-10"],
      [false, "2026-12-12"],
      [false, "2026-12-13"],
    ]);
  });

  it("plus de séances que de jours restants : les dernières deviennent facultatives, rien n'est reporté", () => {
    const dimanche = construireProgramme(epreuves, decouvrir, reglages, new Set(), "2026-12-13");
    expect(dimanche.seances.map((s) => s.jour)).toEqual(["2026-12-13", null, null, null]);
  });

  it("sans aucune donnée, propose les aptitudes à découvrir", () => {
    const p = construireProgramme([], decouvrir, reglages, new Set(), "2026-12-07");
    expect(p.seances[0].epreuves).toEqual([{ nom: "Anglais", pourquoi: "Anglais : aptitude pas encore travaillée" }]);
  });
});

describe("échéances", () => {
  const base = { etape: "psy0", libelle: "PSY0", date: "2027-03-15T09:30", nature: "personnelle", source: "" };
  it("heure de Paris, hiver comme été", () => {
    expect(depuisChampParis("2027-03-15T09:30")).toBe("2027-03-15T08:30:00.000Z");
    expect(depuisChampParis("2027-07-01T09:30")).toBe("2027-07-01T07:30:00.000Z");
    expect(versChampParis("2027-07-01T07:30:00.000Z")).toBe("2027-07-01T09:30");
    expect(depuisChampParis("2027-02-30T09:30")).toBeNull();
  });
  it("une date officielle exige une source en https", () => {
    expect(validerEcheance({ ...base, nature: "officielle" })).toMatchObject({ ok: false });
    expect(validerEcheance({ ...base, nature: "officielle", source: "http://exemple.fr" })).toMatchObject({ ok: false });
    expect(validerEcheance({ ...base, nature: "officielle", source: "https://exemple.fr/annonce" })).toMatchObject({
      ok: true,
      valeur: { nature: "officielle", source_url: "https://exemple.fr/annonce" },
    });
    expect(validerEcheance({ ...base, nature: "certaine" })).toMatchObject({ ok: false });
  });
  it("prochaine échéance et compte à rebours", () => {
    const maintenant = new Date("2026-12-11T12:00:00Z");
    const liste = [
      { id: "passee", date_cible: "2026-12-01T00:00:00Z" },
      { id: "loin", date_cible: "2027-06-01T00:00:00Z" },
      { id: "proche", date_cible: "2027-01-01T00:00:00Z" },
    ];
    expect(prochaine(liste, maintenant)?.id).toBe("proche");
    expect(decomposer(90061000)).toEqual({ j: 1, h: 1, min: 1, s: 1 });
    expect(decomposer(-5)).toEqual({ j: 0, h: 0, min: 0, s: 0 });
  });
});
