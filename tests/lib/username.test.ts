import { describe, expect, it } from "vitest";
import {
  DEFAULT_HASHTAG,
  normalizeHashtag,
  normalizeUsername,
  resolveHashtag,
  validateHashtag,
  validateUsername,
} from "@/lib/username";

describe("username", () => {
  it("normaliza espacios y mayúsculas", () => {
    expect(normalizeUsername("  Juan_Perez  ")).toBe("juan_perez");
  });

  it("rechaza nombres vacíos", () => {
    expect(validateUsername("")).toBe("Ingresá un nombre de usuario.");
  });

  it("rechaza nombres demasiado cortos", () => {
    expect(validateUsername("ab")).toContain("al menos 3");
  });

  it("rechaza caracteres inválidos", () => {
    expect(validateUsername("juan perez")).toContain("letras minúsculas");
  });

  it("acepta un nombre válido", () => {
    expect(validateUsername("juan_perez_10")).toBeNull();
  });
});

describe("hashtag", () => {
  it("normaliza mayúsculas y saca el numeral", () => {
    expect(normalizeHashtag(" #futb ")).toBe("FUTB");
  });

  it("usa #FUTB por defecto", () => {
    expect(resolveHashtag("")).toBe(DEFAULT_HASHTAG);
    expect(DEFAULT_HASHTAG).toBe("FUTB");
  });

  it("rechaza hashtags con formato inválido", () => {
    expect(validateHashtag("FUT")).toContain("4 caracteres");
    expect(validateHashtag("FUTBOL")).toContain("4 caracteres");
  });

  it("acepta un hashtag válido", () => {
    expect(validateHashtag("Bahi")).toBeNull();
  });
});
