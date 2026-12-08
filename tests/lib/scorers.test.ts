import { describe, expect, it } from "vitest";
import {
  buildScorers,
  countAttributedGoals,
  validateGoalAttribution,
} from "@/lib/scorers";

const baseEvent = {
  teamId: "team-a",
  teamName: "Bahía FC",
  teamSlug: "bahia-fc",
};

describe("scorers", () => {
  it("cuenta goles por jugador, ignora autogoles e invitados y ordena", () => {
    const scorers = buildScorers([
      {
        ...baseEvent,
        playerId: "p1",
        playerName: "Ana",
        username: "ana",
        type: "goal",
      },
      {
        ...baseEvent,
        playerId: "p2",
        playerName: "Bruno",
        username: "bruno",
        type: "goal",
      },
      {
        ...baseEvent,
        playerId: "p2",
        playerName: "Bruno",
        username: "bruno",
        type: "goal",
      },
      {
        ...baseEvent,
        playerId: null,
        playerName: null,
        username: null,
        type: "own_goal",
      },
      {
        ...baseEvent,
        playerId: null,
        playerName: null,
        username: null,
        type: "goal",
      },
    ]);

    expect(scorers).toHaveLength(2);
    expect(scorers[0]).toMatchObject({
      playerId: "p2",
      playerName: "Bruno",
      goals: 2,
    });
    expect(scorers[1]).toMatchObject({ playerId: "p1", goals: 1 });
  });

  it("ordena por nombre cuando hay empate de goles", () => {
    const scorers = buildScorers([
      {
        ...baseEvent,
        playerId: "p2",
        playerName: "Zoe",
        username: "zoe",
        type: "goal",
      },
      {
        ...baseEvent,
        playerId: "p1",
        playerName: "Ana",
        username: "ana",
        type: "goal",
      },
    ]);

    expect(scorers.map((row) => row.playerName)).toEqual(["Ana", "Zoe"]);
  });

  it("cuenta autogoles para el equipo beneficiado", () => {
    const events = [
      { teamId: "team-a", type: "goal" as const },
      { teamId: "team-a", type: "own_goal" as const },
      { teamId: "team-b", type: "goal" as const },
    ];

    expect(countAttributedGoals(events, "team-a")).toBe(2);
    expect(countAttributedGoals(events, "team-b")).toBe(1);
  });

  it("rechaza goles atribuidos que superan el marcador", () => {
    const events = [
      { teamId: "team-a", type: "goal" as const },
      { teamId: "team-a", type: "goal" as const },
      { teamId: "team-b", type: "goal" as const },
    ];

    expect(
      validateGoalAttribution("team-a", "team-b", 2, 1, events),
    ).toBeNull();
    expect(
      validateGoalAttribution("team-a", "team-b", 1, 1, events),
    ).toContain("no pueden superar");
  });
});
