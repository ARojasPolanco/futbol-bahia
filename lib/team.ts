export const TEAM_FORMATS = {
  F5: { min: 5, max: 10 },
  F7: { min: 7, max: 12 },
  F9: { min: 9, max: 15 },
  F11: { min: 11, max: 18 },
} as const;

export type TeamFormat = keyof typeof TEAM_FORMATS;

export const TEAM_STATUS_LABELS: Record<string, string> = {
  draft: "Borrador",
  incomplete: "Incompleto",
  active: "Activo",
  suspended: "Suspendido",
  archived: "Archivado",
};

export const ADMIN_TEAM_STATUSES = [
  "active",
  "incomplete",
  "archived",
] as const;

export function isAdminTeamStatus(
  value: string,
): value is (typeof ADMIN_TEAM_STATUSES)[number] {
  return ADMIN_TEAM_STATUSES.includes(
    value as (typeof ADMIN_TEAM_STATUSES)[number],
  );
}

export const TEAM_ROLE_LABELS: Record<string, string> = {
  captain: "Capitán",
  subcaptain: "Subcapitán",
  player: "Jugador",
};

export function isTeamFormat(value: string): value is TeamFormat {
  return value in TEAM_FORMATS;
}

export function getTeamLimits(format: string) {
  return isTeamFormat(format) ? TEAM_FORMATS[format] : TEAM_FORMATS.F5;
}

export function getTeamStatus(
  format: string,
  memberCount: number,
  currentStatus = "incomplete",
): string {
  if (currentStatus === "suspended" || currentStatus === "archived") {
    return currentStatus;
  }

  return memberCount >= getTeamLimits(format).min ? "active" : "incomplete";
}

export function canAddMember(format: string, memberCount: number): boolean {
  return memberCount < getTeamLimits(format).max;
}

export function normalizeTeamFormats(values: string[]): string[] {
  return Array.from(
    new Set(values.filter((value) => isTeamFormat(value))),
  );
}

export function validateTeamFormats(values: string[]): string | null {
  const formats = normalizeTeamFormats(values);

  if (formats.length === 0) {
    return "Elegí al menos un formato.";
  }

  return null;
}

export function normalizeTeamName(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

export function slugifyTeamName(value: string): string {
  const slug = normalizeTeamName(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slug || "equipo";
}

export function validateTeamName(value: string): string | null {
  const name = normalizeTeamName(value);

  if (name.length < 3) {
    return "El nombre del equipo debe tener al menos 3 caracteres.";
  }

  if (name.length > 50) {
    return "El nombre del equipo no puede superar los 50 caracteres.";
  }

  return null;
}

export function validateTeamInput(input: {
  name: string;
  format: string;
  zone: string;
}): string | null {
  const nameError = validateTeamName(input.name);

  if (nameError) {
    return nameError;
  }

  if (!isTeamFormat(input.format)) {
    return "Elegí un formato válido: F5, F7 u F11.";
  }

  if (!input.zone.trim()) {
    return "Ingresá la zona del equipo.";
  }

  if (input.zone.trim().length > 80) {
    return "La zona no puede superar los 80 caracteres.";
  }

  return null;
}

export function normalizeInviteCode(value: string): string {
  return value.trim().replace(/\s+/g, "").toUpperCase();
}

export function generateInviteCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";

  for (let index = 0; index < 8; index += 1) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)];
  }

  return code;
}
