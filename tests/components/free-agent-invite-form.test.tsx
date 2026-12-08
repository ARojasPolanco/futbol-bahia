import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { FreeAgentInviteForm } from "@/components/free-agent-invite-form";

describe("FreeAgentInviteForm", () => {
  it("renderiza los jugadores libres", () => {
    render(
      <FreeAgentInviteForm
        action={vi.fn()}
        matchId="match-1"
        freeAgents={[
          {
            id: "user-1",
            name: "Jugador Libre",
            username: "libre",
            hashtag: "FUTB",
            positions: ["delantero"],
          },
        ]}
      />,
    );

    expect(screen.getByLabelText("Jugador libre")).toBeInTheDocument();
    expect(screen.getByText(/Jugador Libre/)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Invitar jugador libre" }),
    ).toBeInTheDocument();
  });
});
