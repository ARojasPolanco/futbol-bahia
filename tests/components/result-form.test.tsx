import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ResultForm } from "@/components/result-form";

describe("ResultForm", () => {
  it("renderiza los dos marcadores", () => {
    render(
      <ResultForm
        action={vi.fn()}
        matchId="match-1"
        homeTeamName="Bahía FC"
        awayTeamName="Atlético Prueba"
        homePlayers={[]}
        awayPlayers={[]}
      />,
    );

    expect(screen.getByLabelText("Bahía FC")).toBeInTheDocument();
    expect(screen.getByLabelText("Atlético Prueba")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Cargar resultado" }),
    ).toBeInTheDocument();
  });

  it("permite cargar goles por jugador y autogoles", () => {
    render(
      <ResultForm
        action={vi.fn()}
        matchId="match-1"
        homeTeamName="Bahía FC"
        awayTeamName="Atlético Prueba"
        homePlayers={[
          { id: "player-1", name: "Jugador Uno" },
          { id: "player-2", name: "Jugador Dos" },
        ]}
        awayPlayers={[{ id: "player-3", name: "Jugador Tres" }]}
      />,
    );

    expect(
      screen.getByRole("group", { name: "Goleadores de Bahía FC" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("group", { name: "Goleadores de Atlético Prueba" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Jugador Uno")).toHaveAttribute(
      "name",
      "homePlayed:player-1",
    );
    expect(screen.getByLabelText("Jugador Uno")).toBeChecked();
    expect(screen.getByLabelText("Goles de Jugador Uno")).toHaveAttribute(
      "name",
      "homeGoal:player-1",
    );
    expect(screen.getByLabelText("Goles de Jugador Tres")).toHaveAttribute(
      "name",
      "awayGoal:player-3",
    );
    expect(
      screen.getByLabelText(
        "Autogoles de Bahía FC (suman a Atlético Prueba)",
      ),
    ).toHaveAttribute("name", "homeOwnGoals");
    expect(
      screen.getByLabelText(
        "Autogoles de Atlético Prueba (suman a Bahía FC)",
      ),
    ).toHaveAttribute("name", "awayOwnGoals");
  });
});
