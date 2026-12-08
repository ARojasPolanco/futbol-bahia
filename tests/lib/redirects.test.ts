import { describe, expect, it } from "vitest";
import { safeNextPath } from "@/lib/redirects";

describe("safeNextPath", () => {
  it("permite rutas internas", () => {
    expect(safeNextPath("/invitar/ABC123")).toBe("/invitar/ABC123");
  });

  it("rechaza URLs externas y protocol-relative", () => {
    expect(safeNextPath("https://evil.example")).toBe("/cuenta");
    expect(safeNextPath("//evil.example")).toBe("/cuenta");
  });

  it("usa el fallback cuando no hay valor", () => {
    expect(safeNextPath(undefined)).toBe("/cuenta");
  });
});
