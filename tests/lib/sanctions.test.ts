import { describe, expect, it } from "vitest";
import {
  isSanctionActive,
  sanctionBlocks,
  validateAppealInput,
  validateSanctionInput,
} from "@/lib/sanctions";

const now = Date.parse("2026-12-08T12:00:00Z");
const past = new Date(now - 60_000);
const future = new Date(now + 60_000);

describe("sanctions", () => {
  it("considera activa solo una sanción vigente", () => {
    expect(isSanctionActive("active", past, null, now)).toBe(true);
    expect(isSanctionActive("active", past, future, now)).toBe(true);
    expect(isSanctionActive("active", future, null, now)).toBe(false);
    expect(isSanctionActive("active", past, past, now)).toBe(false);
    expect(isSanctionActive("revoked", past, null, now)).toBe(false);
  });

  it("mapea qué acciones bloquea cada tipo", () => {
    expect(sanctionBlocks("warning", "play")).toBe(false);
    expect(sanctionBlocks("suspension", "play")).toBe(true);
    expect(sanctionBlocks("suspension", "team_actions")).toBe(false);
    expect(sanctionBlocks("restriction", "team_actions")).toBe(true);
    expect(sanctionBlocks("restriction", "play")).toBe(false);
    expect(sanctionBlocks("ban", "play")).toBe(true);
    expect(sanctionBlocks("ban", "team_actions")).toBe(true);
    expect(sanctionBlocks("points_deduction", "play")).toBe(false);
  });

  it("valida los datos de la sanción", () => {
    const base = {
      type: "warning",
      reason: "Insultos reiterados en el partido",
      targetUserId: "user-1",
      targetTeamId: null,
      pointsDeducted: 0,
      format: "",
    };

    expect(validateSanctionInput(base)).toBeNull();
    expect(validateSanctionInput({ ...base, type: "otra" })).toContain(
      "tipo de sanción",
    );
    expect(
      validateSanctionInput({ ...base, targetTeamId: "team-1" }),
    ).toContain("no ambos");
    expect(
      validateSanctionInput({
        ...base,
        type: "points_deduction",
        targetUserId: null,
        targetTeamId: "team-1",
        pointsDeducted: 0,
      }),
    ).toContain("cuántos puntos");
    expect(
      validateSanctionInput({
        ...base,
        type: "points_deduction",
        targetUserId: null,
        targetTeamId: "team-1",
        pointsDeducted: 3,
      }),
    ).toContain("formato");
  });

  it("valida la resolución de una apelación", () => {
    expect(validateAppealInput("accepted", "Se revoca")).toBeNull();
    expect(validateAppealInput("pending", "Se revoca")).toContain(
      "resolución válida",
    );
    expect(validateAppealInput("rejected", "ok")).toContain("nota");
  });
});
