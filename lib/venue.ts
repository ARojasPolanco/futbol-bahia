import { isTeamFormat } from "@/lib/team";

export const VENUE_FORMAT_OPTIONS = ["F5", "F7", "F11"] as const;

export function normalizeVenueFormats(values: string[]): string[] {
  return values.filter((value) => isTeamFormat(value));
}

export function validateVenueInput(input: {
  name: string;
  address: string;
  zone: string;
  formats: string[];
  referencePrice: number | null;
}): string | null {
  if (input.name.trim().length < 3) {
    return "El nombre de la cancha debe tener al menos 3 caracteres.";
  }

  if (input.name.trim().length > 80) {
    return "El nombre de la cancha no puede superar los 80 caracteres.";
  }

  if (!input.address.trim()) {
    return "Ingresá la dirección.";
  }

  if (!input.zone.trim()) {
    return "Ingresá la zona.";
  }

  if (input.formats.length === 0) {
    return "Elegí al menos un formato.";
  }

  if (
    input.referencePrice !== null &&
    (!Number.isFinite(input.referencePrice) || input.referencePrice < 0)
  ) {
    return "El precio de referencia no puede ser negativo.";
  }

  return null;
}
