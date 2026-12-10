import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  BarChart,
  ComparisonChart,
  LineChart,
  SplitBar,
} from "@/components/stat-charts";

describe("stat charts", () => {
  it("muestra valores y etiquetas en el gráfico de barras", () => {
    render(
      <BarChart
        title="Goles por partido"
        data={[
          { label: "Bahía", value: 2 },
          { label: "Beta", value: 0 },
        ]}
      />,
    );

    expect(
      screen.getByRole("img", {
        name: /Goles por partido. Bahía: 2, Beta: 0/,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("Bahía")).toBeInTheDocument();
  });

  it("muestra el estado vacío del gráfico de barras", () => {
    render(<BarChart title="Goles" data={[]} emptyLabel="Sin partidos." />);

    expect(screen.getByText("Sin partidos.")).toBeInTheDocument();
  });

  it("resume victorias, empates y derrotas", () => {
    render(
      <SplitBar
        title="Resultados"
        segments={[
          { label: "Victorias", value: 3, tone: "win" },
          { label: "Empates", value: 1, tone: "draw" },
          { label: "Derrotas", value: 2, tone: "loss" },
        ]}
      />,
    );

    expect(
      screen.getByRole("img", {
        name: /Victorias: 3, Empates: 1, Derrotas: 2/,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Victorias/)).toBeInTheDocument();
  });

  it("dibuja la línea y sus etiquetas", () => {
    render(
      <LineChart
        title="Goles acumulados"
        values={[0, 1, 3]}
        labels={["01/01", "02/01", "03/01"]}
      />,
    );

    expect(
      screen.getByRole("img", {
        name: /01\/01: 0, 02\/01: 1, 03\/01: 3/,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("03/01")).toBeInTheDocument();
  });

  it("compara goles a favor y en contra", () => {
    render(
      <ComparisonChart
        title="Goles"
        rows={[
          { label: "A favor", value: 5, tone: "win" },
          { label: "En contra", value: 2, tone: "loss" },
        ]}
      />,
    );

    expect(screen.getByText("A favor")).toBeInTheDocument();
    expect(screen.getByText("5")).toBeInTheDocument();
  });
});
