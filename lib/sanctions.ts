export const SANCTION_TYPES: Record<string, string> = {
  warning: "Advertencia",
  suspension: "Suspensión",
  restriction: "Restricción",
  ban: "Ban",
  points_deduction: "Pérdida de puntos",
};

export const SANCTION_STATUS_LABELS: Record<string, string> = {
  active: "Activa",
  revoked: "Revocada",
  expired: "Vencida",
};

export type SanctionAction = "play" | "team_actions";

export function isSanctionActive(
  status: string,
  startsAt: Date,
  endsAt: Date | null,
  now: number = Date.now(),
): boolean {
  if (status !== "active") {
    return false;
  }

  if (startsAt.getTime() > now) {
    return false;
  }

  return !endsAt || endsAt.getTime() > now;
}

export function sanctionBlocks(
  type: string,
  action: SanctionAction,
): boolean {
  if (type === "ban") {
    return true;
  }

  if (type === "suspension") {
    return action === "play";
  }

  if (type === "restriction") {
    return action === "team_actions";
  }

  return false;
}

export function validateSanctionInput(input: {
  type: string;
  reason: string;
  targetUserId: string | null;
  targetTeamId: string | null;
  pointsDeducted: number;
  format: string;
}): string | null {
  if (!(input.type in SANCTION_TYPES)) {
    return "Elegí un tipo de sanción válido.";
  }

  if (input.reason.trim().length < 10) {
    return "Contá el motivo de la sanción con al menos 10 caracteres.";
  }

  if (
    (!input.targetUserId && !input.targetTeamId) ||
    (input.targetUserId && input.targetTeamId)
  ) {
    return "Elegí un jugador o un equipo, no ambos.";
  }

  if (input.type === "points_deduction") {
    if (!input.targetTeamId) {
      return "La pérdida de puntos solo aplica a equipos.";
    }

    if (
      !Number.isInteger(input.pointsDeducted) ||
      input.pointsDeducted <= 0
    ) {
      return "Indicá cuántos puntos se descuentan.";
    }

    if (!input.format) {
      return "Elegí el formato de la pérdida de puntos.";
    }
  }

  return null;
}

export function validateAppealInput(
  status: string,
  note: string,
): string | null {
  if (status !== "accepted" && status !== "rejected") {
    return "Elegí una resolución válida.";
  }

  if (note.trim().length < 5) {
    return "Escribí una nota de resolución.";
  }

  return null;
}
