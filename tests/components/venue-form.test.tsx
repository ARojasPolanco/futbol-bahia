import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { VenueForm } from "@/components/venue-form";

describe("VenueForm", () => {
  it("renderiza los campos de la cancha", () => {
    render(<VenueForm action={vi.fn()} />);

    expect(screen.getByLabelText("Nombre de la cancha")).toBeInTheDocument();
    expect(screen.getByLabelText("Dirección")).toBeInTheDocument();
    expect(screen.getByLabelText("Zona")).toBeInTheDocument();
    expect(screen.getByLabelText("F5")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Guardar cancha" }),
    ).toBeInTheDocument();
  });
});
