import { describe, expect, it } from "vitest";
import { salutation } from "./salutation";

// Heures données en UTC ; Paris est à UTC+1 en décembre.
const a = (iso: string) => new Date(iso);

describe("salutation", () => {
  it("dit bonsoir le soir", () => {
    expect(salutation(a("2026-12-11T19:30:00Z"), "Nicolas")).toMatch(/^(Bonsoir|Salut) Nicolas$/);
  });
  it("salue autrement tôt le matin", () => {
    expect(salutation(a("2026-12-11T05:30:00Z"), "Nicolas")).toMatch(/^(Hey|Bonjour|Salut) Nicolas$/);
  });
  it("dit bonjour ou salut la journée", () => {
    expect(salutation(a("2026-12-11T13:00:00Z"), "Nicolas")).toMatch(/^(Bonjour|Salut) Nicolas$/);
  });
  it("garde la même formule toute la tranche horaire d'une journée", () => {
    expect(salutation(a("2026-12-11T09:00:00Z"), null)).toBe(salutation(a("2026-12-11T15:00:00Z"), null));
  });
  it("varie selon les jours", () => {
    const soirs = new Set(Array.from({ length: 6 }, (_, i) => salutation(a(`2026-12-1${i}T19:00:00Z`), null)));
    expect(soirs.size).toBeGreaterThan(1);
  });
});
