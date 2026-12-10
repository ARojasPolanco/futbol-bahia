import { afterEach, describe, expect, it, vi } from "vitest";
import { isDevLoginEnabled } from "@/lib/dev-login";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("dev login", () => {
  it("se desactiva si el flag está apagado", () => {
    vi.stubEnv("AUTH_DEV_LOGIN", "false");
    expect(isDevLoginEnabled()).toBe(false);
  });

  it("se activa en desarrollo con el flag", () => {
    vi.stubEnv("AUTH_DEV_LOGIN", "true");
    vi.stubEnv("NODE_ENV", "development");
    expect(isDevLoginEnabled()).toBe(true);
  });

  it("en producción exige el permiso local explícito", () => {
    vi.stubEnv("AUTH_DEV_LOGIN", "true");
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("AUTH_DEV_LOGIN_LOCAL", "");
    expect(isDevLoginEnabled()).toBe(false);

    vi.stubEnv("AUTH_DEV_LOGIN_LOCAL", "true");
    expect(isDevLoginEnabled()).toBe(true);
  });
});
