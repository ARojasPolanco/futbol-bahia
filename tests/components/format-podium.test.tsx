import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { FormatPodium } from "@/components/format-podium";

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
  }: {
    href: string;
    children: React.ReactNode;
  }) => <a href={href}>{children}</a>,
}));

describe("FormatPodium", () => {
  it("muestra las tres copas con equipos y puntos", () => {
    render(
      <FormatPodium
        format="F5"
        awards={[
          {
            position: 1,
            teamName: "Bahía FC",
            teamSlug: "bahia-fc",
            played: 5,
            points: 15,
          },
          {
            position: 2,
            teamName: "Atlético Prueba",
            teamSlug: "atletico-prueba",
            played: 5,
            points: 12,
          },
          {
            position: 3,
            teamName: "Deportivo Tercero",
            teamSlug: "deportivo-tercero",
            played: 5,
            points: 9,
          },
        ]}
      />,
    );

    expect(screen.getByText("División F5")).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "1.º puesto - Copa de Oro" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "2.º puesto - Copa de Plata" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "3.º puesto - Copa de Bronce" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Bahía FC" })).toHaveAttribute(
      "href",
      "/equipos/bahia-fc",
    );
    expect(screen.getByText("15 pts · 5 PJ")).toBeInTheDocument();
  });
});
