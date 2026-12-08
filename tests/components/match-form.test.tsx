import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MatchForm } from "@/components/match-form";

describe("MatchForm", () => {
  it("renderiza canchas y el formulario de partido", () => {
    render(
      <MatchForm
        action={vi.fn()}
        defaultFormat="F5"
        allowedFormats={["F5", "F7"]}
        venues={[
          {
            id: "venue-1",
            name: "Complejo Norte",
            zone: "Centro",
            formats: ["F5", "F7"],
            referencePrice: 45000,
          },
        ]}
      />,
    );

    expect(screen.getByLabelText("Cancha")).toBeInTheDocument();
    expect(screen.getByLabelText("Formato")).toHaveValue("F5");
    expect(
      screen.getByText(/Declaro que reservé el turno/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Publicar partido" }),
    ).toBeInTheDocument();
  });
});
