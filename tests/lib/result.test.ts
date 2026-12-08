import { describe, expect, it } from "vitest";
import {
  buildAwards,
  buildStandings,
  findTeamPosition,
  getResultPoints,
  isAutoConfirmable,
  validateResultInput,
  DISPUTE_RESOLUTION_LABELS,
  RESULT_STATUS_LABELS,
  RESULT_VERSION_LABELS,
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

  it("solo da copas a equipos con 5 partidos y corta en 3", () => {
    const standings = buildStandings([
      ...makeEntries("a", "Equipo A", 5, 3),
      ...makeEntries("b", "Equipo B", 4, 3),
      ...makeEntries("c", "Equipo C", 6, 3),
      ...makeEntries("d", "Equipo D", 7, 3),
      ...makeEntries("e", "Equipo E", 5, 1),
    ]);
    const awards = buildAwards(standings);

    expect(awards).toHaveLength(3);
    expect(awards.map((award) => award.teamId)).toEqual(["d", "c", "a"]);
    expect(awards.map((award) => award.position)).toEqual([1, 2, 3]);
    expect(awards[0].played).toBe(7);
  });

  it("no entrega copas si nadie llega a 5 partidos", () => {
    const standings = buildStandings(makeEntries("a", "Equipo A", 4, 3));

    expect(buildAwards(standings)).toEqual([]);
  });

  it("encuentra la posición del equipo en la tabla", () => {
    const standings = buildStandings([
      ...makeEntries("a", "Equipo A", 6, 3),
      ...makeEntries("b", "Equipo B", 5, 3),
      ...makeEntries("c", "Equipo C", 5, 1),
    ]);

    expect(findTeamPosition(standings, "b")).toEqual({
      position: 2,
      totalTeams: 3,
      played: 5,
      points: 15,
      goalDifference: 5,
    });
    expect(findTeamPosition(standings, "z")).toBeNull();
  });

  it("resta puntos de sanción sin sumar partidos jugados", () => {
    const standings = buildStandings([
      ...makeEntries("a", "Equipo A", 5, 3),
      {
        teamId: "a",
        teamName: "Equipo A",
        teamSlug: "a",
        points: -3,
        goalsFor: 0,
        goalsAgainst: 0,
        type: "sanction",
        status: "active",
      },
    ]);

    expect(standings[0].points).toBe(12);
    expect(standings[0].played).toBe(5);
  });

  it("etiqueta estados y resoluciones de disputa", () => {
    expect(RESULT_STATUS_LABELS.disputed).toBe("En disputa");
    expect(RESULT_STATUS_LABELS.annulled).toBe("Anulado");
    expect(DISPUTE_RESOLUTION_LABELS.upheld).toBe("Resultado validado");
    expect(DISPUTE_RESOLUTION_LABELS.corrected).toBe("Resultado corregido");
    expect(DISPUTE_RESOLUTION_LABELS.annulled).toBe("Partido anulado");
    expect(RESULT_VERSION_LABELS.corrected).toBe("Corregido");
  });
});

function makeEntries(
  teamId: string,
  teamName: string,
  games: number,
  pointsEach: number,
) {
  return Array.from({ length: games }, () => ({
    teamId,
    teamName,
    teamSlug: teamId,
    points: pointsEach,
    goalsFor: 1,
    goalsAgainst: 0,
    type: "match",
    status: "active",
  }));
}
