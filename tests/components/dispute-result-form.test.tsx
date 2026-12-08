import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DisputeResultForm } from "@/components/dispute-result-form";

describe("DisputeResultForm", () => {
  it("muestra motivo, evidencia y aviso cuando Cloudinary no está configurado", () => {
    render(
      <DisputeResultForm
        action={vi.fn()}
        resultId="result-1"
        evidenceEnabled={false}
      />,
    );

    expect(screen.getByLabelText("Motivo de la disputa")).toBeInTheDocument();
    expect(screen.getByLabelText("Evidencia (opcional)")).toHaveAttribute(
      "type",
      "file",
    );
    expect(
      screen.getByText(
        "La carga de imágenes no está configurada en este entorno.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Disputar resultado" }),
    ).toBeInTheDocument();
  });

  it("indica el límite de la evidencia cuando está habilitada", () => {
    render(
      <DisputeResultForm
        action={vi.fn()}
        resultId="result-1"
        evidenceEnabled
      />,
    );

    expect(
      screen.getByText("Una captura o foto. Máximo 4 MB."),
    ).toBeInTheDocument();
  });
});
