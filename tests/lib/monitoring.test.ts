import { afterEach, describe, expect, it, vi } from "vitest";
import { onRequestError } from "@/instrumentation";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("monitoring", () => {
  it("loguea el error y envía el webhook si está configurado", async () => {
    vi.stubEnv("MONITORING_WEBHOOK_URL", "https://monitor.test/errors");
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);
    const consoleMock = vi.spyOn(console, "error").mockImplementation(() => {});

    await onRequestError(
      new Error("boom"),
      { path: "/partidos", method: "GET" } as never,
      { routerKind: "App Router", routePath: "/partidos" } as never,
    );

    expect(consoleMock).toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalledWith(
      "https://monitor.test/errors",
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("solo loguea si no hay webhook", async () => {
    vi.stubEnv("MONITORING_WEBHOOK_URL", "");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const consoleMock = vi.spyOn(console, "error").mockImplementation(() => {});

    await onRequestError(
      new Error("boom"),
      { path: "/", method: "GET" } as never,
      {} as never,
    );

    expect(consoleMock).toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
