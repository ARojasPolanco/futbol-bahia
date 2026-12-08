import { describe, expect, it } from "vitest";
import {
  buildStandings,
  getResultPoints,
  isAutoConfirmable,
  validateResultInput,
} from "@/lib/result";

describe("result", () => {
  it("calcula puntos de victoria, empate y derrota", () => {
    expect(getResultPoints(3, 1)).toEqual({ home: 3, away: 0 });
    expect(getResultPoints(1, 1)).toEqual({ home: 1, away: 1 });
    expect(getResultPoints(0, 2)).toEqual({ home: 0, away: 3 });
  });

  it("valida marcadores", () => {
    expect(validateResultInput(2, 1)).toBeNull();
    expect(validateResultInput(-1, 0)).toContain("enteros");
    expect(validateResultInput(100, 0)).toContain("99");
  });

  it("auto-confirma a las 48 horas", () => {
    const oldDate = new Date(Date.now() - 49 * 60 * 60 * 1000);
    const recentDate = new Date(Date.now() - 47 * 60 * 60 * 1000);
    expect(isAutoConfirmable(oldDate, "pending")).toBe(true);
    expect(isAutoConfirmable(recentDate, "pending")).toBe(false);
    expect(isAutoConfirmable(oldDate, "confirmed")).toBe(false);
  });

  it("arma la tabla y ordena por puntos y diferencia de gol", () => {
    const standings = buildStandings([
      {
        teamId: "a",
        teamName: "Equipo A",
        teamSlug: "equipo-a",
        points: 3,
        goalsFor: 2,
        goalsAgainst: 1,
        type: "match",
        status: "active",
      },
      {
        teamId: "b",
        teamName: "Equipo B",
        teamSlug: "equipo-b",
        points: 3,
        goalsFor: 4,
        goalsAgainst: 0,
        type: "match",
        status: "active",
      },
      {
        teamId: "b",
        teamName: "Equipo B",
        teamSlug: "equipo-b",
        points: 0,
        goalsFor: 1,
        goalsAgainst: 2,
        type: "match",
        status: "active",
      },
    ]);

    expect(standings[0].teamName).toBe("Equipo B");
    expect(standings[0].points).toBe(3);
    expect(standings[0].goalDifference).toBe(3);
    expect(standings[0].played).toBe(2);
  });
});
