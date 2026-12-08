import { describe, expect, it } from "vitest";
import {
  isReportCategory,
  isReportTargetSide,
  validateReportInput,
  validateReportResolution,
} from "@/lib/reports";

describe("reports", () => {
  it("valida categorías y motivo", () => {
    expect(isReportCategory("conduct")).toBe(true);
    expect(isReportCategory("otra")).toBe(false);
    expect(validateReportInput("conduct", "Insultó al rival")).toBeNull();
    expect(validateReportInput("otra", "Insultó al rival")).toContain(
      "motivo válido",
    );
    expect(validateReportInput("conduct", "corto")).toContain("10 caracteres");
  });

  it("valida la resolución", () => {
    expect(validateReportResolution("resolved", "Se aplicó advertencia")).toBeNull();
    expect(validateReportResolution("open", "Se aplicó advertencia")).toContain(
      "resolución válida",
    );
    expect(validateReportResolution("resolved", "ok")).toContain(
      "nota de resolución",
    );
  });

  it("reconoce a la parte reportada por usuario o equipo", () => {
    const report = {
      reporterUserId: "reporter",
      reportedUserId: "target",
      reportedTeamId: "team-1",
    };

    expect(isReportTargetSide(report, "target", [])).toBe(true);
    expect(isReportTargetSide(report, "other", ["team-1"])).toBe(true);
    expect(isReportTargetSide(report, "reporter", ["team-2"])).toBe(false);
  });
});
