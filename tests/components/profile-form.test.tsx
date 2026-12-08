import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ProfileForm } from "@/components/profile-form";

const defaults = {
  name: "Jugador Prueba",
  birthdate: "2000-05-10",
  foot: "derecha",
  positions: ["mediocampista"],
  playFormat: "F7",
  level: "intermedio",
  zone: "Bahía Blanca centro",
  availability: "Martes y jueves",
  bio: "Juego de mediocampista.",
  photoUrl: null,
  cloudinaryConfigured: false,
};

describe("ProfileForm", () => {
  it("muestra los datos del perfil y el aviso de Cloudinary", () => {
    render(<ProfileForm action={vi.fn()} defaults={defaults} />);

    expect(screen.getByLabelText("Nombre")).toHaveValue("Jugador Prueba");
    expect(screen.getByLabelText("Pie hábil")).toHaveValue("derecha");
    expect(screen.getByLabelText("Formato")).toHaveValue("F7");
    expect(screen.getByLabelText("Nivel")).toHaveValue("intermedio");
    expect(screen.getByLabelText("mediocampista")).toBeChecked();
    expect(
      screen.getByText(/Cloudinary no está configurado/i),
    ).toBeInTheDocument();
  });
});
