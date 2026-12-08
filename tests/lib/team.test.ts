import { describe, expect, it } from "vitest";
import {
  canAddMember,
  generateInviteCode,
  getTeamLimits,
  getTeamStatus,
  isAdminTeamStatus,
  normalizeInviteCode,
  slugifyTeamName,
  validateTeamInput,
  validateTeamName,
} from "@/lib/team";

describe("team", () => {
  it("genera un slug sin acentos ni espacios", () => {
    expect(slugifyTeamName("Bahía Fútbol Club")).toBe("bahia-futbol-club");
  });

  it("valida el nombre del equipo", () => {
    expect(validateTeamName("AB")).toContain("al menos 3");
    expect(validateTeamName("Bahía FC")).toBeNull();
  });

  it("devuelve los límites por formato", () => {
    expect(getTeamLimits("F5")).toEqual({ min: 5, max: 10 });    expect(getTeamLimits("F7")).toEqual({ min: 7, max: 12 });
    expect(getTeamLimits("F9")).toEqual({ min: 9, max: 15 });
    expect(getTeamLimits("F11")).toEqual({ min: 11, max: 18 });
  });

  it("valida los estados que puede fijar administración", () => {
    expect(isAdminTeamStatus("active")).toBe(true);
    expect(isAdminTeamStatus("archived")).toBe(true);
    expect(isAdminTeamStatus("suspended")).toBe(false);
    expect(isAdminTeamStatus("otro")).toBe(false);
  });
  it("calcula el estado del equipo", () => {
    expect(getTeamStatus("F5", 4)).toBe("incomplete");
    expect(getTeamStatus("F5", 5)).toBe("active");
    expect(getTeamStatus("F5", 5, "suspended")).toBe("suspended");
  });

  it("valida la capacidad del plantel", () => {
    expect(canAddMember("F5", 9)).toBe(true);
    expect(canAddMember("F5", 10)).toBe(false);
  });

  it("valida el formulario del equipo", () => {
    expect(
      validateTeamInput({ name: "Bahía FC", format: "F7", zone: "Centro" }),
    ).toBeNull();
    expect(
      validateTeamInput({ name: "Bahía FC", format: "F8", zone: "Centro" }),
    ).toContain("formato válido");
  });

  it("genera y normaliza códigos de invitación", () => {
    const code = generateInviteCode();
    expect(code).toMatch(/^[A-Z0-9]{8}$/);
    expect(normalizeInviteCode(` ${code.toLowerCase()} `)).toBe(code);
  });
});
