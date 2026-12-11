import { describe, expect, it } from "vitest";
import { lireSources, validerFiche } from "./fiche";
import { tirerAuSort } from "./quiz";
import { blocs, segments } from "./texte";

describe("mise en forme des fiches", () => {
  it("reconnaît titres, puces, étapes, encadrés et paragraphes", () => {
    const b = blocs("## Déroulé\nUne phrase\nsur deux lignes.\n\n- un\n- deux\n\n1. a\n2. b\n\n> Conseil AF Pro.\n### Fin");
    expect(b.map((x) => x.type)).toEqual(["titre", "paragraphe", "liste", "liste", "encadre", "titre"]);
    expect(b[1]).toEqual({ type: "paragraphe", segments: [{ type: "texte", texte: "Une phrase sur deux lignes." }] });
    expect(b[2]).toMatchObject({ ordonnee: false, elements: [[{ texte: "un" }], [{ texte: "deux" }]] });
    expect(b[3]).toMatchObject({ ordonnee: true });
  });
  it("gras et liens sûrs seulement", () => {
    expect(segments("**PSY0** voir [Air France](https://airfrance.fr) et [stats](/resultats)")).toEqual([
      { type: "gras", texte: "PSY0" },
      { type: "texte", texte: " voir " },
      { type: "lien", texte: "Air France", url: "https://airfrance.fr" },
      { type: "texte", texte: " et " },
      { type: "lien", texte: "stats", url: "/resultats" },
    ]);
    expect(segments("[x](javascript:alert(1))").every((s) => s.type === "texte")).toBe(true);
    expect(segments("[x](http://site.fr)").every((s) => s.type === "texte")).toBe(true);
    expect(segments("[x](//site.fr)").every((s) => s.type === "texte")).toBe(true);
  });
  it("aucun HTML n'est interprété", () => {
    expect(blocs("<script>alert(1)</script>")).toEqual([
      { type: "paragraphe", segments: [{ type: "texte", texte: "<script>alert(1)</script>" }] },
    ]);
  });
});

describe("formulaire de fiche", () => {
  const base = {
    slug: "deroule-psy0",
    rubrique: "psy0",
    titre: "Déroulé",
    resume: "",
    corps: "Texte.",
    niveau: "N1",
    sources: "Air France | https://exemple.fr | 2026-12-11",
    ordre: "1",
    publie_le: "2026-12-11",
    verifie_le: "2026-12-11",
  };
  it("accepte une fiche complète", () => {
    const v = validerFiche(base);
    expect(v.ok && v.valeur.sources).toEqual([{ nom: "Air France", url: "https://exemple.fr", consulte_le: "2026-12-11" }]);
    expect(v.ok && v.valeur.publie).toBe(false);
  });
  it("exige une source sauf en N4", () => {
    expect(validerFiche({ ...base, sources: "" }).ok).toBe(false);
    expect(validerFiche({ ...base, sources: "", niveau: "N4" }).ok).toBe(true);
  });
  it("refuse les sources mal formées", () => {
    expect(lireSources("Air France | http://x.fr | 2026-12-11").ok).toBe(false);
    expect(lireSources("Air France | https://x.fr").ok).toBe(false);
    expect(lireSources(" | https://x.fr | 2026-12-11").ok).toBe(false);
  });
  it("refuse une adresse de fiche invalide", () => {
    expect(validerFiche({ ...base, slug: "Déroulé PSY0" }).ok).toBe(false);
  });
});

describe("tirage du quiz", () => {
  it("tire sans doublon et au plus n éléments", () => {
    const t = tirerAuSort([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], 10);
    expect(t).toHaveLength(10);
    expect(new Set(t).size).toBe(10);
    expect(tirerAuSort([1, 2], 10)).toHaveLength(2);
  });
});

describe("segments de code", () => {
  it("lit un code météo entre accents graves, sans interpréter ce qu'il contient", () => {
    expect(segments("Vent `24015G27KT` et **rafales**")).toEqual([
      { type: "texte", texte: "Vent " },
      { type: "code", texte: "24015G27KT" },
      { type: "texte", texte: " et " },
      { type: "gras", texte: "rafales" },
    ]);
    expect(segments("`**pas gras**`")).toEqual([{ type: "code", texte: "**pas gras**" }]);
  });
});
