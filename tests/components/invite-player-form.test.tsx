import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { InvitePlayerForm } from "@/components/invite-player-form";

describe("InvitePlayerForm", () => {
  it("renderiza el buscador y el botón de invitación", () => {
    render(<InvitePlayerForm action={vi.fn()} teamId="team-1" />);

    expect(screen.getByLabelText("Buscar jugador")).toHaveAttribute(
      "placeholder",
      "nombre#FUTB",
    );
    expect(
      screen.getByRole("button", { name: "Invitar jugador" }),
    ).toBeInTheDocument();
  });
});
