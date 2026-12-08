import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FormatPositions } from "@/components/format-positions";

describe("FormatPositions", () => {
  it("muestra la posición del equipo en cada formato", () => {
    render(
      <FormatPositions
        positions={[
          {
            format: "F5",
            position: 1,
            totalTeams: 3,
            played: 5,
            points: 15,
            goalDifference: 8,
          },
          {
            format: "F7",
            position: 3,
            totalTeams: 3,
            played: 5,
            points: 6,
            goalDifference: -2,
          },
        ]}
      />,
    );

    expect(screen.getByText("F5")).toBeInTheDocument();
    expect(screen.getByText("1.º de 3")).toBeInTheDocument();
    expect(screen.getByText("15 pts · 5 PJ · DG 8")).toBeInTheDocument();
    expect(screen.getByText("F7")).toBeInTheDocument();
    expect(screen.getByText("3.º de 3")).toBeInTheDocument();
  });

  it("muestra un mensaje cuando no hay posiciones", () => {
    render(<FormatPositions positions={[]} />);

    expect(
      screen.getByText(
        "Todavía no hay posiciones oficiales en la temporada activa.",
      ),
    ).toBeInTheDocument();
  });
});
