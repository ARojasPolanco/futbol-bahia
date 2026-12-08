import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SeasonForm } from "@/components/season-form";

describe("SeasonForm", () => {
  it("renderiza nombre e inicio/cierre", () => {
    render(<SeasonForm action={vi.fn()} />);

    expect(screen.getByLabelText("Nombre de la temporada")).toBeInTheDocument();
    expect(screen.getByLabelText("Inicio")).toBeInTheDocument();
    expect(screen.getByLabelText("Cierre")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Crear temporada" }),
    ).toBeInTheDocument();
  });
});
