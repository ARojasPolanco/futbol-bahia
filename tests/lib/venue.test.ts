import { describe, expect, it } from "vitest";
import {
  normalizeVenueFormats,
  validateVenueInput,
} from "@/lib/venue";

describe("venue", () => {
  it("normaliza formatos válidos", () => {
    expect(normalizeVenueFormats(["F5", "F7", "F9", "F8"])).toEqual([
      "F5",
      "F7",
      "F9",
    ]);
  });

  it("valida una cancha completa", () => {
    expect(
      validateVenueInput({
        name: "Complejo Norte",
        address: "Av. Alem 123",
        zone: "Centro",
        formats: ["F5", "F7"],
        referencePrice: 45000,
      }),
    ).toBeNull();
  });

  it("exige al menos un formato", () => {
    expect(
      validateVenueInput({
        name: "Complejo Norte",
        address: "Av. Alem 123",
        zone: "Centro",
        formats: [],
        referencePrice: null,
      }),
    ).toBe("Elegí al menos un formato.");
  });

  it("rechaza precios negativos", () => {
    expect(
      validateVenueInput({
        name: "Complejo Norte",
        address: "Av. Alem 123",
        zone: "Centro",
        formats: ["F5"],
        referencePrice: -1,
      }),
    ).toContain("negativo");
  });
});
