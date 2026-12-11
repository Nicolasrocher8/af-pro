import { describe, expect, it } from "vitest";
import { suiteSure } from "./chemins";

describe("suiteSure", () => {
  it("garde un chemin interne", () => {
    expect(suiteSure("/nouveau-mot-de-passe")).toBe("/nouveau-mot-de-passe");
  });
  it("refuse toute autre adresse", () => {
    for (const s of ["https://exemple.com", "//exemple.com", "/\\exemple.com", "javascript:alert(1)", "", null]) {
      expect(suiteSure(s)).toBe("/");
    }
  });
});
