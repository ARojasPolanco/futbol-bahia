import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SearchForm } from "@/components/search-form";

describe("SearchForm", () => {
  it("renderiza el buscador con el valor inicial", () => {
    render(<SearchForm defaultValue="jugador#FUTB" />);

    expect(screen.getByLabelText("Buscar jugador")).toHaveValue(
      "jugador#FUTB",
    );
    expect(
      screen.getByRole("button", { name: "Buscar" }),
    ).toBeInTheDocument();
  });
});
