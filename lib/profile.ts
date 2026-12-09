export const FOOT_OPTIONS = ["derecha", "izquierda", "ambas"] as const;
export const POSITION_OPTIONS = [
  "arquero",
  "defensor",
  "mediocampista",
  "delantero",
] as const;
export const PLAY_FORMAT_OPTIONS = ["F5", "F7", "F11"] as const;
export const LEVEL_OPTIONS = [
  "competitivo",
  "intermedio",
  "recreativo",
] as const;

export const MIN_AGE = 18;

export function getAge(birthdate: Date, now = new Date()): number {
  let age = now.getFullYear() - birthdate.getFullYear();
  const monthDiff = now.getMonth() - birthdate.getMonth();

  if (
    monthDiff < 0 ||
    (monthDiff === 0 && now.getDate() < birthdate.getDate())
  ) {
    age -= 1;
  }

  return age;
}

export type ProfileInput = {
  name: string;
  birthdate: string;
  foot: string;
  positions: string[];
  playFormat: string;
  level: string;
  zone: string;
  availability: string;
  bio: string;
};

export function parseProfileFormData(formData: FormData): ProfileInput {
  return {
    name: String(formData.get("name") ?? "").trim(),
    birthdate: String(formData.get("birthdate") ?? "").trim(),
    foot: String(formData.get("foot") ?? "").trim(),
    positions: formData
      .getAll("positions")
      .map((position) => String(position)),
    playFormat: String(formData.get("playFormat") ?? "").trim(),
    level: String(formData.get("level") ?? "").trim(),
    zone: String(formData.get("zone") ?? "").trim(),
    availability: String(formData.get("availability") ?? "").trim(),
    bio: String(formData.get("bio") ?? "").trim(),
  };
}

export function validateProfile(input: ProfileInput): string | null {
  if (input.name.length < 2) {
    return "Ingresá tu nombre.";
  }

  if (!input.birthdate) {
    return "Ingresá tu fecha de nacimiento.";
  }

  const birthdate = new Date(`${input.birthdate}T00:00:00`);

  if (Number.isNaN(birthdate.getTime())) {
    return "La fecha de nacimiento no es válida.";
  }

  if (birthdate > new Date()) {
    return "La fecha de nacimiento no puede ser futura.";
  }

  if (getAge(birthdate) < MIN_AGE) {
    return "Tenés que ser mayor de 18 años para usar Fútbol Bahía.";
  }

  if (!FOOT_OPTIONS.includes(input.foot as (typeof FOOT_OPTIONS)[number])) {
    return "Elegí tu pie hábil.";
  }

  if (input.positions.length === 0) {
    return "Elegí al menos una posición.";
  }

  if (
    input.positions.some(
      (position) =>
        !POSITION_OPTIONS.includes(
          position as (typeof POSITION_OPTIONS)[number],
        ),
    )
  ) {
    return "Hay una posición inválida.";
  }

  if (
    !PLAY_FORMAT_OPTIONS.includes(
      input.playFormat as (typeof PLAY_FORMAT_OPTIONS)[number],
    )
  ) {
    return "Elegí un formato de juego.";
  }

  if (
    !LEVEL_OPTIONS.includes(input.level as (typeof LEVEL_OPTIONS)[number])
  ) {
    return "Elegí tu nivel de juego.";
  }

  if (!input.zone) {
    return "Ingresá tu zona.";
  }

  if (!input.availability) {
    return "Ingresá tu disponibilidad.";
  }

  if (input.bio.length > 500) {
    return "La bio no puede superar los 500 caracteres.";
  }

  return null;
}
