import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { lireExport } from "../pilotest/lecteur";
import { statsGlobales, statsParAptitude, statsParEpreuve } from "../stats/calculs";
import { calculerIndice } from "../stats/indice";
import { controler, nombresAutorises } from "./controle";
import { rediger } from "./ia";
import { redigerSansIA } from "./redaction";
import { analysable, construireResume, type ResumeAnalyse } from "./resume";

const MAINTENANT = new Date("2026-12-11T12:00:00Z");
const tentatives = [7, 6, 7, 8, 7, 5, 5, 6, 5, 4].map((s, i) => ({
  epreuve: "Objets 3D",
  stanine: s,
  scorePct: 60 + i,
  faiteLe: new Date(MAINTENANT.getTime() - (10 - i) * 86400000).toISOString(),
}));
tentatives.push({ epreuve: "Anglais", stanine: 2, scorePct: 30, faiteLe: MAINTENANT.toISOString() });

function resumePour(t = tentatives): ResumeAnalyse {
  const ep = statsParEpreuve(t, [{ epreuve: "Objets 3D", aptitudeId: "vs" }]);
  const ap = statsParAptitude(ep, [{ id: "vs", nom: "Vision spatiale" }]);
  const gl = statsGlobales(t, ep, MAINTENANT);
  return construireResume(ep, ap, gl, calculerIndice(ep, ap, gl, t, MAINTENANT));
}

describe("résumé chiffré", () => {
  it("contient les chiffres calculés, sans tentative individuelle ni donnée personnelle", () => {
    const r = resumePour();
    expect(r.epreuves_mesurees).toEqual([
      expect.objectContaining({ nom: "Objets 3D", tentatives: 10, mediane_5_dernieres: 5, mediane_5_precedentes: 7, ecart: -2, tendance: "baisse" }),
    ]);
    expect(r.epreuves_trop_peu_de_donnees).toEqual([{ nom: "Anglais", tentatives: 1 }]);
    expect(JSON.stringify(r)).not.toMatch(/score|@/i);
  });
  it("rien à analyser sans épreuve mesurée", () => {
    expect(analysable(statsParEpreuve(tentatives.slice(0, 4), []))).toBe(false);
  });
});

describe("contrôle de la réponse", () => {
  const r = resumePour();
  it("accepte des nombres présents dans le résumé, y compris décimaux à la française", () => {
    expect(nombresAutorises(r).has("3")).toBe(true); // « Objets 3D »
    expect(
      controler({ bilan: "Objets 3D est passé d'une médiane de 7 à 5 sur tes 10 tentatives.", priorites: [] }, r),
    ).toEqual([]);
  });
  it("rejette un nombre inventé, une probabilité, plus de 3 priorités", () => {
    const p = { titre: "Objets 3D", justification: "médiane 5" };
    const erreurs = controler(
      { bilan: "Tu as 87 % de chances de réussite.", priorites: [p, p, p, p] },
      r,
    );
    expect(erreurs).toContain("nombre absent du résumé : 87");
    expect(erreurs).toContain("plus de 3 priorités");
    expect(erreurs.some((e) => e.startsWith("formulation interdite"))).toBe(true);
  });
});

function fauxClient(sorties: unknown[]) {
  const parse = vi.fn();
  for (const s of sorties) parse.mockResolvedValueOnce({ stop_reason: "end_turn", parsed_output: s });
  return { client: { messages: { parse } } as never, parse };
}

describe("rédaction par l'IA (client simulé, aucun appel réel)", () => {
  const r = resumePour();
  const bonne = { bilan: "Objets 3D baisse : médiane 5 contre 7.", priorites: [{ titre: "Objets 3D", justification: "Écart de -2." }] };
  it("garde une réponse conforme, avec Haiku 5.5 en effort bas", async () => {
    const { client, parse } = fauxClient([bonne]);
    expect(await rediger(r, client)).toEqual({ ok: true, reponse: bonne });
    expect(parse.mock.calls[0][0]).toMatchObject({ model: "claude-haiku-5-5", output_config: { effort: "low" } });
  });
  it("réessaie une fois après une réponse avec un chiffre inventé, puis abandonne", async () => {
    const fausse = { bilan: "Ta médiane est de 6,2.", priorites: [] };
    const a = fauxClient([fausse, bonne]);
    expect((await rediger(r, a.client)).ok).toBe(true);
    const b = fauxClient([fausse, fausse]);
    expect(await rediger(r, b.client)).toEqual({ ok: false, raison: "nombre absent du résumé : 6,2" });
    expect(b.parse).toHaveBeenCalledTimes(2);
  });
  it("un refus du modèle donne « non disponible », sans second appel", async () => {
    const parse = vi.fn().mockResolvedValue({ stop_reason: "refusal", parsed_output: null });
    expect(await rediger(r, { messages: { parse } } as never)).toEqual({ ok: false, raison: "refus du modèle" });
    expect(parse).toHaveBeenCalledTimes(1);
  });
});

const reel = new URL("../../../donnees-privees/pilotest-2026-12-10.csv", import.meta.url);
describe.skipIf(!existsSync(reel))("export réel", () => {
  it("le résumé reste petit (quelques milliers de caractères)", () => {
    const t = lireExport(readFileSync(reel, "utf8")).lues;
    const ep = statsParEpreuve(t, []);
    const ap = statsParAptitude(ep, []);
    const gl = statsGlobales(t, ep, MAINTENANT);
    const r = construireResume(ep, ap, gl, calculerIndice(ep, ap, gl, t, MAINTENANT));
    expect(r.epreuves_mesurees).toHaveLength(13);
    expect(JSON.stringify(r).length).toBeLessThan(6000);
  });
});

describe("analyse rédigée par l'appli (sans IA)", () => {
  it("cite uniquement des nombres du résumé et donne au plus 3 priorités", () => {
    const r = resumePour();
    const a = redigerSansIA(r);
    expect(controler(a, r)).toEqual([]);
    expect(a.priorites[0]).toEqual({
      titre: "Reprendre Objets 3D sur Pilotest",
      justification: "Médiane des 5 dernières tentatives : 5, contre 7 sur les 5 précédentes.",
    });
    expect(a.priorites.map((p) => p.titre)).toContain("Compléter Anglais");
    expect(a.bilan).toMatch(/en baisse sur Objets 3D/);
  });
  it("même entrée, même texte", () => {
    expect(redigerSansIA(resumePour())).toEqual(redigerSansIA(resumePour()));
  });
});

describe.skipIf(!existsSync(reel))("analyse sans IA sur l'export réel", () => {
  it("passe tous les contrôles", () => {
    const t = lireExport(readFileSync(reel, "utf8")).lues;
    const ep = statsParEpreuve(t, []);
    const ap = statsParAptitude(ep, []);
    const gl = statsGlobales(t, ep, MAINTENANT);
    const r = construireResume(ep, ap, gl, calculerIndice(ep, ap, gl, t, MAINTENANT));
    const a = redigerSansIA(r);
    expect(controler(a, r)).toEqual([]);
    expect(a.priorites.length).toBeGreaterThan(0);
    expect(a.bilan).toMatch(/en hausse notamment sur [^.]+, et en baisse sur Memory 2 Back couleurs\./);
  });
});
