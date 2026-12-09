"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/db";
import { matches, reports, teams, users } from "@/db/schema";
import { isAdmin } from "@/lib/admin";
import { uploadReportEvidence } from "@/lib/cloudinary";
import { trackEvent } from "@/lib/analytics";
import {
  isReportTargetSide,
  validateReportInput,
  validateReportResolution,
} from "@/lib/reports";
import {
  getReportDetails,
  getTeamIdsForUser,
  notifyTeamCaptains,
  notifyUser,
  recordAudit,
} from "@/lib/reports-service";

export type ReportFormState = {
  error: string;
};

export async function createReport(
  _previousState: ReportFormState,
  formData: FormData,
): Promise<ReportFormState> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  const category = String(formData.get("category") ?? "");
  const reason = String(formData.get("reason") ?? "").trim();
  const reportedUserId = String(formData.get("reportedUserId") ?? "") || null;
  const reportedTeamId = String(formData.get("reportedTeamId") ?? "") || null;
  const matchId = String(formData.get("matchId") ?? "") || null;
  const validationError = validateReportInput(category, reason);

  if (validationError) {
    return { error: validationError };
  }

  if (!reportedUserId && !reportedTeamId && !matchId) {
    return { error: "El reporte necesita un jugador, equipo o partido." };
  }

  if (reportedUserId) {
    const [user] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.id, reportedUserId))
      .limit(1);

    if (!user) {
      return { error: "El jugador reportado no existe." };
    }
  }

  if (reportedTeamId) {
    const [team] = await db
      .select({ id: teams.id })
      .from(teams)
      .where(eq(teams.id, reportedTeamId))
      .limit(1);

    if (!team) {
      return { error: "El equipo reportado no existe." };
    }
  }

  if (matchId) {
    const [match] = await db
      .select({ id: matches.id })
      .from(matches)
      .where(eq(matches.id, matchId))
      .limit(1);

    if (!match) {
      return { error: "El partido reportado no existe." };
    }
  }

  let evidenceUrl: string | undefined;
  const evidence = formData.get("evidence");

  if (evidence instanceof File && evidence.size > 0) {
    try {
      evidenceUrl = await uploadReportEvidence(evidence);
    } catch (error) {
      if (error instanceof Error && error.message === "FILE_TOO_LARGE") {
        return { error: "La evidencia no puede superar los 4 MB." };
      }

      if (error instanceof Error && error.message === "INVALID_FILE_TYPE") {
        return { error: "La evidencia debe ser una imagen." };
      }

      return { error: "No pudimos guardar la evidencia. Intentá de nuevo." };
    }
  }

  const [report] = await db
    .insert(reports)
    .values({
      reporterUserId: session.user.id,
      reportedUserId,
      reportedTeamId,
      matchId,
      category,
      reason,
      evidenceUrl,
    })
    .returning({ id: reports.id });

  await recordAudit({
    actorUserId: session.user.id,
    action: "report.created",
    entityType: "report",
    entityId: report.id,
    detail: `Categoría: ${category}`,
  });

  await trackEvent({
    name: "report.created",
    userId: session.user.id,
    metadata: { reportId: report.id, category },
  });

  const link = `/reportes/${report.id}`;

  if (reportedUserId) {
    await notifyUser({
      userId: reportedUserId,
      type: "report",
      title: "Recibiste un reporte",
      body: "Podés leer el motivo y responder.",
      link,
    });
  }

  if (reportedTeamId) {
    await notifyTeamCaptains({
      teamId: reportedTeamId,
      type: "report",
      title: "Reportaron a tu equipo",
      body: "Podés leer el motivo y responder.",
      link,
    });
  }

  revalidatePath("/reportes");
  revalidatePath("/admin/reportes");
  redirect(link);
}

export async function respondToReport(formData: FormData) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  const reportId = String(formData.get("reportId") ?? "");
  const responseText = String(formData.get("response") ?? "").trim();
  const report = await getReportDetails(reportId);

  if (!report || report.report.status !== "open") {
    redirect(`/reportes/${reportId}?error=estado`);
  }

  const teamIds = await getTeamIdsForUser(session.user.id);

  if (
    !isReportTargetSide(report.report, session.user.id, teamIds) ||
    report.report.reporterUserId === session.user.id
  ) {
    redirect(`/reportes/${reportId}?error=permiso`);
  }

  if (responseText.length < 5) {
    redirect(`/reportes/${reportId}?error=respuesta`);
  }

  await db
    .update(reports)
    .set({
      responseText,
      responseAt: new Date(),
      status: "responded",
      updatedAt: new Date(),
    })
    .where(eq(reports.id, reportId));

  await recordAudit({
    actorUserId: session.user.id,
    action: "report.responded",
    entityType: "report",
    entityId: reportId,
  });

  await notifyUser({
    userId: report.report.reporterUserId,
    type: "report",
    title: "Respondieron tu reporte",
    body: "Soporte puede revisar el caso con la respuesta.",
    link: `/reportes/${reportId}`,
  });

  revalidatePath(`/reportes/${reportId}`);
  revalidatePath("/admin/reportes");
  redirect(`/reportes/${reportId}?ok=respuesta`);
}

export async function resolveReport(formData: FormData) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  if (!isAdmin(session.user.email)) {
    redirect("/admin/reportes?error=permiso");
  }

  const reportId = String(formData.get("reportId") ?? "");
  const status = String(formData.get("status") ?? "");
  const note = String(formData.get("note") ?? "").trim();
  const validationError = validateReportResolution(status, note);

  if (validationError) {
    redirect("/admin/reportes?error=datos");
  }

  const report = await getReportDetails(reportId);

  if (!report || report.report.status === "resolved") {
    redirect("/admin/reportes?error=estado");
  }

  await db
    .update(reports)
    .set({
      status,
      resolutionNote: note,
      resolvedBy: session.user.id,
      resolvedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(reports.id, reportId));

  await recordAudit({
    actorUserId: session.user.id,
    action: "report.resolved",
    entityType: "report",
    entityId: reportId,
    detail: status,
  });

  await notifyUser({
    userId: report.report.reporterUserId,
    type: "report",
    title: status === "resolved" ? "Tu reporte fue resuelto" : "Tu reporte fue descartado",
    body: note,
    link: `/reportes/${reportId}`,
  });

  if (report.report.reportedUserId) {
    await notifyUser({
      userId: report.report.reportedUserId,
      type: "report",
      title: "Se resolvió un reporte sobre vos",
      body: note,
      link: `/reportes/${reportId}`,
    });
  }

  if (report.report.reportedTeamId) {
    await notifyTeamCaptains({
      teamId: report.report.reportedTeamId,
      type: "report",
      title: "Se resolvió un reporte sobre tu equipo",
      body: note,
      link: `/reportes/${reportId}`,
    });
  }

  revalidatePath("/admin/reportes");
  revalidatePath("/admin/auditoria");
  redirect("/admin/reportes?ok=1");
}
