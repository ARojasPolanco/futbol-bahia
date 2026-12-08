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
      />,
    );

    expect(screen.getByLabelText("Bahía FC")).toBeInTheDocument();
    expect(screen.getByLabelText("Atlético Prueba")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Cargar resultado" }),
    ).toBeInTheDocument();
  });
});
