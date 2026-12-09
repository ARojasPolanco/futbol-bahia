import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { UsernameForm } from "@/components/username-form";

describe("UsernameForm", () => {
  it("permite dejar el hashtag vacío y muestra el valor por defecto", () => {
    render(<UsernameForm action={vi.fn()} />);

    expect(screen.getByLabelText("Hashtag (opcional)")).toHaveValue("");
    expect(screen.getByText(/#FUTB/)).toBeInTheDocument();
  });

  it("muestra el error que devuelve el servidor", async () => {
    const action = vi.fn(async () => ({
      error: "Ese nombre de usuario ya está en uso.",
    }));

    render(<UsernameForm action={action} />);

    await userEvent.type(
      screen.getByLabelText("Nombre de usuario"),
      "juan_perez",
    );
    await userEvent.click(screen.getByRole("checkbox"));
    await userEvent.click(
      screen.getByRole("button", { name: "Guardar usuario" }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Ese nombre de usuario ya está en uso.",
    );
    expect(action).toHaveBeenCalledOnce();
  });
});
