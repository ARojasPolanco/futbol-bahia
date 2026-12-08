import { describe, expect, it } from "vitest";
import {
  isWithinMatchCutoff,
  validateMatchInput,
} from "@/lib/match";

const futureDate = new Date(Date.now() + 24 * 60 * 60 * 1000)
  .toISOString()
  .slice(0, 16);

const validMatch = {
  venueId: "venue-1",
  format: "F5",
  scheduledAt: futureDate,
  pricePerTeam: 45000,
  level: "intermedio",
  gender: "mixto",
  bookingDeclared: true,
  notes: "",
};

describe("match", () => {
  it("acepta un partido válido", () => {
    expect(validateMatchInput(validMatch)).toBeNull();
  });

  it("exige una cancha", () => {
    expect(
      validateMatchInput({ ...validMatch, venueId: "" }),
    ).toBe("Elegí una cancha.");
  });

  it("rechaza fechas pasadas", () => {
    expect(
      validateMatchInput({
        ...validMatch,
        scheduledAt: "2020-01-01T10:00",
      }),
    ).toContain("futuro");
  });

  it("exige declarar la reserva", () => {
    expect(
      validateMatchInput({ ...validMatch, bookingDeclared: false }),
    ).toContain("reservaste");
  });

  it("detecta el corte de 3 horas", () => {
    expect(
      isWithinMatchCutoff(new Date(Date.now() + 60 * 60 * 1000)),
    ).toBe(true);
    expect(
      isWithinMatchCutoff(new Date(Date.now() + 4 * 60 * 60 * 1000)),
    ).toBe(false);
  });
});
