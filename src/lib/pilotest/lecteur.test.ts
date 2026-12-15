import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { classerPourImport, cleTentative, FormatNonReconnu, lireDate, lireExport } from "./lecteur";

describe("lireDate", () => {
  it("convertit l'heure d'hiver de Paris en UTC", () => {
    expect(lireDate("dimanche 07 Décembre 2025 12h47")).toBe("2025-12-07T11:47:00.000Z");
  });
  it("convertit l'heure d'été de Paris en UTC", () => {
    expect(lireDate("mercredi 08 Juillet 2026 09h36")).toBe("2026-07-08T07:36:00.000Z");
  });
  it("accepte un mois sans accent", () => {
    expect(lireDate("samedi 01 Aout 2026 10h00")).toBe("2026-08-01T08:00:00.000Z");
  });
  it("refuse une date impossible", () => {
    expect(lireDate("lundi 31 Février 2026 10h00")).toBeNull();
    expect(lireDate("hier soir")).toBeNull();
  });
});

describe("lireExport, fichier fabriqué", () => {
  const fichier =
    "﻿test,score,stanine,at\r\n\r\n" +
    "\tObjets 3D,88%,7,vendredi 04 Décembre 2026 13h07\r\n" +
    "\tPair ou impair,2%,1,dimanche 07 Décembre 2025 12h47\r\n" +
    "\tObjets 3D,88%,7,vendredi 04 Décembre 2026 13h07\r\n" +
    "\tTest, avec virgule,50%,5,lundi 02 Mars 2026 08h00\r\n" +
    "\tBilles,abc,5,lundi 02 Mars 2026 08h00\r\n" +
    "\tBilles,40%,12,lundi 02 Mars 2026 08h00\r\n" +
    "\tBilles,40%\r\n";
  const r = lireExport(fichier);

  it("garde les lignes identiques et les signale", () => {
    expect(r.lues).toHaveLength(4);
    expect(r.identiquesDansFichier).toBe(1);
  });
  it("refuse les lignes illisibles avec leur numéro et leur raison", () => {
    expect(r.rejets.map((x) => x.ligne)).toEqual([7, 8, 9]);
    expect(r.rejets[0].raison).toContain("score");
    expect(r.rejets[1].raison).toContain("Stanine");
    expect(r.rejets[2].raison).toBe("colonnes manquantes");
  });
  it("retire la tabulation, garde une virgule dans le nom et le texte d'origine", () => {
    expect(r.lues[0].epreuve).toBe("Objets 3D");
    expect(r.lues.some((t) => t.epreuve === "Test, avec virgule")).toBe(true);
    expect(r.lues[0].dateTexte).toBe("vendredi 04 Décembre 2026 13h07");
    expect(r.lues[0].brut).toBe("\tObjets 3D,88%,7,vendredi 04 Décembre 2026 13h07");
  });
  it("conserve la Stanine telle quelle", () => {
    expect(r.lues.map((t) => t.stanine)).toEqual([7, 1, 7, 5]);
  });
});

describe("formats refusés", () => {
  it("refuse un JSON en expliquant pourquoi", () => {
    expect(() => lireExport('[{"test":"Billes"}]')).toThrow(/JSON/);
  });
  it("refuse un autre CSV", () => {
    expect(() => lireExport("nom;score\nx;1")).toThrow(FormatNonReconnu);
  });
  it("refuse un fichier vide", () => {
    expect(() => lireExport("")).toThrow(FormatNonReconnu);
  });
});

describe("classerPourImport", () => {
  const { lues } = lireExport(
    "test,score,stanine,at\n\n" +
      "\tBilles,85%,6,lundi 07 Décembre 2026 07h54\n" +
      "\tBilles,85%,6,lundi 07 Décembre 2026 07h54\n" +
      "\tAirways,55%,4,jeudi 10 Décembre 2026 06h12\n",
  );
  it("tout est nouveau sur une base vide, y compris deux lignes identiques", () => {
    expect(classerPourImport(lues, []).nouvelles).toHaveLength(3);
  });
  it("compte par occurrence", () => {
    const r = classerPourImport(lues, [cleTentative(lues[0])]);
    expect(r.dejaImportees).toHaveLength(1);
    expect(r.nouvelles).toHaveLength(2);
  });
  it("un second import du même fichier n'ajoute rien", () => {
    expect(classerPourImport(lues, lues.map(cleTentative)).nouvelles).toHaveLength(0);
  });
});

// Exports réels du porteur du projet : dossier donnees-privees/, jamais dans le dépôt.
const ancien = new URL("../../../donnees-privees/pilotest-2026-12-04.csv", import.meta.url);
const recent = new URL("../../../donnees-privees/pilotest-2026-12-10.csv", import.meta.url);
describe.skipIf(!existsSync(ancien) || !existsSync(recent))("exports réels", () => {
  it("lit tout sans rejet", () => {
    const a = lireExport(readFileSync(ancien, "utf8"));
    const b = lireExport(readFileSync(recent, "utf8"));
    expect(a.lues).toHaveLength(270);
    expect(b.lues).toHaveLength(289);
    expect(a.rejets).toHaveLength(0);
    expect(b.rejets).toHaveLength(0);
    expect(new Set(b.lues.map((t) => t.epreuve)).size).toBe(19);
  });
  it("le second export ajoute 19 tentatives et reconnaît les 270 déjà importées", () => {
    const a = lireExport(readFileSync(ancien, "utf8"));
    const b = lireExport(readFileSync(recent, "utf8"));
    const r = classerPourImport(b.lues, a.lues.map(cleTentative));
    expect(r.nouvelles).toHaveLength(19);
    expect(r.dejaImportees).toHaveLength(270);
  });
});
