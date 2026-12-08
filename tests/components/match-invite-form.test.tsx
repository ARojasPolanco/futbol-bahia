import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MatchInviteForm } from "@/components/match-invite-form";

describe("MatchInviteForm", () => {
  it("renderiza los equipos disponibles", () => {
    render(
      <MatchInviteForm
        action={vi.fn()}
        matchId="match-1"
        teams={[
          {
            id: "team-1",
            name: "Atlético Prueba",
            zone: "Norte",
            format: "F5",
          },
        ]}
      />,
    );

    expect(screen.getByLabelText("Equipo a invitar")).toBeInTheDocument();
    expect(screen.getByText(/Atlético Prueba/)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Invitar equipo" }),
    ).toBeInTheDocument();
  });
});
