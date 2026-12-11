import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Supabase active « safeupdate » : un UPDATE ou un DELETE sans WHERE envoyé par l'appli est refusé.
// La base de test (PGlite) n'a pas cette protection : on la vérifie ici en relisant les scripts.
const dossier = new URL("../migrations/", import.meta.url);

describe("scripts SQL", () => {
  for (const f of readdirSync(dossier).filter((x) => x.endsWith(".sql"))) {
    it(`${f} : chaque UPDATE et DELETE a un WHERE`, () => {
      const sql = readFileSync(new URL(f, dossier), "utf8")
        .replace(/--[^\n]*/g, "")
        .replace(/\/\*[\s\S]*?\*\//g, "");
      const instructions = sql.split(";").map((x) => x.trim().replace(/\s+/g, " "));
      const fautives = instructions.filter((x) => {
        const m = x.match(/\b(update|delete from)\s+(?!on\b)[\w.]+\s+(set\b|where\b|$)/i);
        if (!m || /\bbefore update\b|\bafter (insert|update)\b|\bupdate on\b|grant|revoke|policy|trigger/i.test(x.slice(0, m.index)))
          return false;
        return !/\bwhere\b/i.test(x.slice(m.index));
      });
      expect(fautives).toEqual([]);
    });
  }
});
