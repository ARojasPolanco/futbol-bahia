import { isTeamFormat } from "@/lib/team";

export const MATCH_LEVELS = [
  "competitivo",
  "intermedio",
  "recreativo",
] as const;

export const MATCH_GENDERS = ["mixto", "masculino", "femenino"] as const;

export const MATCH_STATUS_LABELS: Record<string, string> = {
  published_open: "Buscando rival",
  confirmed: "Confirmado",
  validated: "Validado",
  disputed: "En disputa",
  cancelled: "Cancelado",
  played: "Jugado",
};

export const MATCH_LEVEL_LABELS: Record<string, string> = {
  competitivo: "Competitivo",
  intermedio: "Intermedio",
  recreativo: "Recreativo",
};

export function validateMatchInput(input: {
  venueId: string;
  format: string;
  scheduledAt: string;
  pricePerTeam: number;
  level: string;
  gender: string;
  bookingDeclared: boolean;
  notes: string;
}): string | null {
  if (!input.venueId) {
    return "Elegí una cancha.";
  }

  if (!isTeamFormat(input.format)) {
    return "Elegí un formato válido: F5, F7 u F11.";
  }

  const date = new Date(input.scheduledAt);

  if (Number.isNaN(date.getTime())) {
    return "Ingresá una fecha y hora válidas.";
  }

  if (date.getTime() <= Date.now()) {
    return "El partido tiene que ser en el futuro.";
  }

  if (!Number.isFinite(input.pricePerTeam) || input.pricePerTeam < 0) {
    return "El precio por equipo no puede ser negativo.";
  }

  if (
    !MATCH_LEVELS.includes(
      input.level as (typeof MATCH_LEVELS)[number],
    )
  ) {
    return "Elegí un nivel válido.";
  }

  if (
    !MATCH_GENDERS.includes(
      input.gender as (typeof MATCH_GENDERS)[number],
    )
  ) {
    return "Elegí una categoría válida.";
  }

  if (!input.bookingDeclared) {
    return "Tenés que declarar que reservaste el turno.";
  }

  if (input.notes.length > 500) {
    return "Las notas no pueden superar los 500 caracteres.";
  }

  return null;
}

export function toDateTimeLocal(value: Date): string {
  const offset = value.getTimezoneOffset();
  const local = new Date(value.getTime() - offset * 60 * 1000);
  return local.toISOString().slice(0, 16);
}

export function formatMatchDate(value: Date): string {
  return value.toLocaleDateString("es-AR", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatMatchPrice(value: number): string {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(value);
}

export function isWithinMatchCutoff(
  scheduledAt: Date,
  hours = 3,
): boolean {
  return scheduledAt.getTime() - Date.now() <= hours * 60 * 60 * 1000;
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}
