export const REPORT_CATEGORIES: Record<string, string> = {
  conduct: "Conducta",
  payment: "Pago",
  fair_play: "Fair play",
  result: "Resultado erróneo",
};

export const REPORT_STATUS_LABELS: Record<string, string> = {
  open: "Abierto",
  responded: "Respondido",
  resolved: "Resuelto",
  dismissed: "Descartado",
};

export function isReportCategory(value: string): boolean {
  return value in REPORT_CATEGORIES;
}

export function validateReportInput(
  category: string,
  reason: string,
): string | null {
  if (!isReportCategory(category)) {
    return "Elegí un motivo válido.";
  }

  if (reason.trim().length < 10) {
    return "Contá qué pasó con al menos 10 caracteres.";
  }

  if (reason.trim().length > 1000) {
    return "El motivo no puede superar los 1000 caracteres.";
  }

  return null;
}

export function validateReportResolution(
  status: string,
  note: string,
): string | null {
  if (status !== "resolved" && status !== "dismissed") {
    return "Elegí una resolución válida.";
  }

  if (note.trim().length < 5) {
    return "Escribí una nota de resolución.";
  }

  return null;
}

type ReportTargets = {
  reporterUserId: string;
  reportedUserId: string | null;
  reportedTeamId: string | null;
};

export function isReportTargetSide(
  report: ReportTargets,
  userId: string,
  teamIds: string[],
): boolean {
  if (report.reportedUserId && report.reportedUserId === userId) {
    return true;
  }

  return Boolean(
    report.reportedTeamId && teamIds.includes(report.reportedTeamId),
  );
}
