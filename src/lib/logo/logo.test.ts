import { describe, expect, it } from "vitest";
import { lireChoixLogo, versionIcone } from "./logo";

describe("logo", () => {
  it("refuse une valeur inconnue", () => {
    expect(lireChoixLogo("rose")).toBe("auto");
    expect(lireChoixLogo(undefined)).toBe("auto");
    expect(lireChoixLogo("clair")).toBe("clair");
  });
  it("le choix du candidat l'emporte sur l'apparence", () => {
    expect(versionIcone("clair", "sombre")).toBe("clair");
    expect(versionIcone("sombre", "clair")).toBe("sombre");
  });
  it("en automatique, suit l'apparence, sombre par défaut", () => {
    expect(versionIcone("auto", "clair")).toBe("clair");
    expect(versionIcone("auto", undefined)).toBe("sombre");
  });
});
