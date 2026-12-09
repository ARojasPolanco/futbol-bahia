import { describe, expect, it } from "vitest";
import {
  getAge,
  parseProfileFormData,
  validateProfile,
  type ProfileInput,
} from "@/lib/profile";

const validProfile: ProfileInput = {
  name: "Jugador Prueba",
  birthdate: "2000-05-10",
  foot: "derecha",
  positions: ["mediocampista"],
  playFormat: "F7",
  level: "intermedio",
  zone: "Bahía Blanca centro",
  availability: "Martes y jueves después de las 20",
  bio: "Juego de mediocampista.",
};

describe("profile validation", () => {
  it("acepta un perfil completo", () => {
    expect(validateProfile(validProfile)).toBeNull();
  });

  it("exige al menos una posición", () => {
    expect(validateProfile({ ...validProfile, positions: [] })).toBe(
      "Elegí al menos una posición.",
    );
  });

  it("rechaza un pie hábil inválido", () => {
    expect(validateProfile({ ...validProfile, foot: "otro" })).toBe(
      "Elegí tu pie hábil.",
    );
  });

  it("rechaza un formato inválido", () => {
    expect(validateProfile({ ...validProfile, playFormat: "F9" })).toBe(
      "Elegí un formato de juego.",
    );
  });

  it("calcula la edad y exige mayoría de edad", () => {
    expect(getAge(new Date("2000-05-10T00:00:00"), new Date("2026-12-09T00:00:00"))).toBe(26);
    expect(getAge(new Date("2008-12-10T00:00:00"), new Date("2026-12-09T00:00:00"))).toBe(17);

    const underage = new Date();
    underage.setFullYear(underage.getFullYear() - 17);
    const birthdate = underage.toISOString().slice(0, 10);

    expect(validateProfile({ ...validProfile, birthdate })).toContain(
      "mayor de 18",
    );
  });

  it("parsea los campos del formulario", () => {
    const formData = new FormData();
    formData.set("name", "  Jugador  ");
    formData.set("birthdate", "2000-05-10");
    formData.set("foot", "izquierda");
    formData.append("positions", "defensor");
    formData.append("positions", "delantero");
    formData.set("playFormat", "F5");
    formData.set("level", "competitivo");
    formData.set("zone", "Centro");
    formData.set("availability", "Lunes");
    formData.set("bio", "Bio");

    const parsed = parseProfileFormData(formData);

    expect(parsed.name).toBe("Jugador");
    expect(parsed.positions).toEqual(["defensor", "delantero"]);
  });
});
