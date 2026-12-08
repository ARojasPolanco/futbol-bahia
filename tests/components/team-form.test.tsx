import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TeamForm } from "@/components/team-form";

describe("TeamForm", () => {
  it("muestra los datos del equipo y el aviso de Cloudinary", () => {
    render(
      <TeamForm
        action={vi.fn()}
        submitLabel="Guardar cambios"
        defaults={{
          teamId: "team-1",
          name: "Bahía FC",
          format: "F7",
          formats: ["F7"],
          zone: "Bahía Blanca centro",
          logoUrl: null,
          cloudinaryConfigured: false,
        }}
      />,
    );

    expect(screen.getByLabelText("Nombre del equipo")).toHaveValue("Bahía FC");
    expect(screen.getByLabelText("Formato")).toHaveValue("F7");
    expect(screen.getByLabelText("Zona")).toHaveValue("Bahía Blanca centro");
    expect(
      screen.getByText(/Cloudinary no está configurado/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Guardar cambios" }),
    ).toBeInTheDocument();
  });
});
