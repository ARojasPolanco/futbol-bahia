import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SignInButtons } from "@/components/sign-in-buttons";

const googleAction = async () => {};
const devAction = async () => {};

describe("SignInButtons", () => {
  it("muestra Google y el acceso de prueba cuando están habilitados", () => {
    render(
      <SignInButtons
        googleAction={googleAction}
        devAction={devAction}
        googleEnabled
        devEnabled
      />,
    );

    expect(
      screen.getByRole("button", { name: "Continuar con Google" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Entrar como prueba" }),
    ).toBeInTheDocument();
  });

  it("avisa cuando Google no está configurado", () => {
    render(
      <SignInButtons
        googleAction={googleAction}
        devAction={devAction}
        googleEnabled={false}
        devEnabled={false}
      />,
    );

    expect(
      screen.getByText("Google OAuth todavía no está configurado en este entorno."),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Continuar con Google" }),
    ).not.toBeInTheDocument();
  });
});
