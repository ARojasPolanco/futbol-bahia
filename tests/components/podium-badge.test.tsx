import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PodiumBadge } from "@/components/podium-badge";

describe("PodiumBadge", () => {
  it("renderiza copa de oro con el número 1", () => {
    render(<PodiumBadge position={1} />);

    expect(
      screen.getByRole("img", { name: "1.º puesto - Copa de Oro" }),
    ).toBeInTheDocument();
    expect(screen.getByText("1")).toBeInTheDocument();
  });

  it("renderiza copa de plata con el número 2", () => {
    render(<PodiumBadge position={2} />);

    expect(
      screen.getByRole("img", { name: "2.º puesto - Copa de Plata" }),
    ).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
  });

  it("renderiza copa de bronce con el número 3", () => {
    render(<PodiumBadge position={3} />);

    expect(
      screen.getByRole("img", { name: "3.º puesto - Copa de Bronce" }),
    ).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
  });
});
