import { describe, expect, it } from "vitest";
import { getUploadContentType, resolveUploadFile } from "@/lib/uploads";

describe("uploads", () => {
  it("resuelve archivos dentro de las carpetas permitidas", () => {
    const file = resolveUploadFile(
      ["profiles", "foto.jpg"],
      "C:\\app",
    );

    expect(file).toContain("public");
    expect(file).toContain("profiles");
    expect(file).toContain("foto.jpg");
  });

  it("rechaza carpetas y rutas peligrosas", () => {
    expect(resolveUploadFile(["otra", "foto.jpg"], "C:\\app")).toBeNull();
    expect(
      resolveUploadFile(["profiles", "..", "secreto.txt"], "C:\\app"),
    ).toBeNull();
    expect(resolveUploadFile(["profiles", "foto.jpg", "extra"], "C:\\app"))
      .toBeNull();
  });

  it("devuelve el content type correcto", () => {
    expect(getUploadContentType("foto.png")).toBe("image/png");
    expect(getUploadContentType("foto.webp")).toBe("image/webp");
    expect(getUploadContentType("foto.jpg")).toBe("image/jpeg");
  });
});
