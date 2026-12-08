import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ReportForm } from "@/components/report-form";

describe("ReportForm", () => {
  it("muestra motivo, relato, evidencia y el objetivo", () => {
    render(
      <ReportForm
        action={vi.fn()}
        targetLabel="Bahía FC"
        reportedTeamId="team-1"
        defaultCategory="result"
      />,
    );

    expect(screen.getByText("Reporte sobre: Bahía FC")).toBeInTheDocument();
    expect(screen.getByLabelText("Motivo")).toHaveValue("result");
    expect(screen.getByLabelText("Qué pasó")).toBeInTheDocument();
    expect(screen.getByLabelText("Evidencia (opcional)")).toHaveAttribute(
      "type",
      "file",
    );
    expect(screen.getByRole("button", { name: "Enviar reporte" })).toBeInTheDocument();
  });

  it("incluye el jugador reportado como campo oculto", () => {
    const { container } = render(
      <ReportForm
        action={vi.fn()}
        targetLabel="Jugador Prueba"
        reportedUserId="user-1"
      />,
    );

    expect(
      container.querySelector('input[name="reportedUserId"]'),
    ).toHaveValue("user-1");
  });
});
