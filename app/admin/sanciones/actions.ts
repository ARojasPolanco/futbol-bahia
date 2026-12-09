"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/db";
import { sanctions } from "@/db/schema";
import { isAdmin } from "@/lib/admin";
import {
  validateAppealInput,
  validateSanctionInput,
} from "@/lib/sanctions";
import { TEAM_FORMATS } from "@/lib/team";
import { trackEvent } from "@/lib/analytics";
import {
  createSanction,
  resolveAppeal,
  revokeSanction,
} from "@/lib/sanctions-service";
import {
  notifyTeamCaptains,
  notifyUser,
  recordAudit,
} from "@/lib/reports-service";

export async function createSanctionAction(formData: FormData) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  if (!isAdmin(session.user.email)) {
    redirect("/admin/sanciones?error=permiso");
  }

  const type = String(formData.get("type") ?? "");
  const target = String(formData.get("target") ?? "");
  const [targetType, targetId] = target.split(":");
  const reason = String(formData.get("reason") ?? "").trim();
  const endsAtValue = String(formData.get("endsAt") ?? "");
  const pointsDeducted = Number(formData.get("pointsDeducted") ?? 0);
  const format = String(formData.get("format") ?? "");
  const targetUserId = targetType === "user" ? targetId || null : null;
  const targetTeamId = targetType === "team" ? targetId || null : null;
  const validationError = validateSanctionInput({
    type,
    reason,
    targetUserId,
    targetTeamId,
    pointsDeducted,
    format,
  });

  if (validationError) {
    redirect("/admin/sanciones?error=datos");
  }

  if (type === "points_deduction" && !(format in TEAM_FORMATS)) {
    redirect("/admin/sanciones?error=datos");
  }

  const endsAt = endsAtValue ? new Date(`${endsAtValue}T23:59:59`) : null;

  if (endsAt && Number.isNaN(endsAt.getTime())) {
    redirect("/admin/sanciones?error=datos");
  }

  const sanctionId = await createSanction({
    reportId: null,
    targetUserId,
    targetTeamId,
    type,
    reason,
    endsAt,
    pointsDeducted: type === "points_deduction" ? pointsDeducted : 0,
    format: type === "points_deduction" ? format : "",
    createdBy: session.user.id,
  });

  await recordAudit({
    actorUserId: session.user.id,
    action: "sanction.created",
    entityType: "sanction",
    entityId: sanctionId,
    detail: type,
  });

  await trackEvent({
    name: "sanction.created",
    userId: session.user.id,
    metadata: { sanctionId, type },
  });

  if (targetUserId) {
    await notifyUser({
      userId: targetUserId,
      type: "sanction",
      title: "Recibiste una sanción",
      body: reason,
      link: "/sanciones",
      email: true,
    });
  }

  if (targetTeamId) {
    await notifyTeamCaptains({
      teamId: targetTeamId,
      type: "sanction",
      title: "Sancionaron a tu equipo",
      body: reason,
      link: "/sanciones",
      email: true,
    });
  }

  revalidatePath("/admin/sanciones");
  revalidatePath("/sanciones");
  revalidatePath("/tabla");
  redirect("/admin/sanciones?ok=1");
}

export async function revokeSanctionAction(formData: FormData) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  if (!isAdmin(session.user.email)) {
    redirect("/admin/sanciones?error=permiso");
  }

  const sanctionId = String(formData.get("sanctionId") ?? "");
  const [sanction] = await db
    .select()
    .from(sanctions)
    .where(eq(sanctions.id, sanctionId))
    .limit(1);

  if (!sanction) {
    redirect("/admin/sanciones?error=estado");
  }

  const revoked = await revokeSanction(sanctionId);

  if (!revoked) {
    redirect("/admin/sanciones?error=estado");
  }

  await recordAudit({
    actorUserId: session.user.id,
    action: "sanction.revoked",
    entityType: "sanction",
    entityId: sanctionId,
  });

  if (sanction.targetUserId) {
    await notifyUser({
      userId: sanction.targetUserId,
      type: "sanction",
      title: "Se revocó una sanción",
      body: "La sanción dejó de estar activa.",
      link: "/sanciones",
      email: true,
    });
  }

  if (sanction.targetTeamId) {
    await notifyTeamCaptains({
      teamId: sanction.targetTeamId,
      type: "sanction",
      title: "Se revocó una sanción al equipo",
      body: "La sanción dejó de estar activa.",
      link: "/sanciones",
      email: true,
    });
  }

  revalidatePath("/admin/sanciones");
  revalidatePath("/sanciones");
  revalidatePath("/tabla");
  redirect("/admin/sanciones?ok=2");
}

export async function resolveAppealAction(formData: FormData) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  if (!isAdmin(session.user.email)) {
    redirect("/admin/sanciones?error=permiso");
  }

  const appealId = String(formData.get("appealId") ?? "");
  const status = String(formData.get("status") ?? "");
  const note = String(formData.get("note") ?? "").trim();
  const validationError = validateAppealInput(status, note);

  if (validationError) {
    redirect("/admin/sanciones?error=datos");
  }

  const resolved = await resolveAppeal({
    appealId,
    status: status as "accepted" | "rejected",
    note,
    adminId: session.user.id,
  });

  if (!resolved) {
    redirect("/admin/sanciones?error=estado");
  }

  await recordAudit({
    actorUserId: session.user.id,
    action: "appeal.resolved",
    entityType: "appeal",
    entityId: appealId,
    detail: status,
  });

  await notifyUser({
    userId: resolved.appellantUserId,
    type: "appeal",
    title:
      status === "accepted"
        ? "Tu apelación fue aceptada"
        : "Tu apelación fue rechazada",
    body: note,
    link: "/sanciones",
  });

  if (status === "accepted") {
    const [sanction] = await db
      .select()
      .from(sanctions)
      .where(eq(sanctions.id, resolved.sanctionId))
      .limit(1);

    if (sanction?.targetUserId) {
      await notifyUser({
        userId: sanction.targetUserId,
        type: "sanction",
        title: "Se revocó una sanción",
        body: "La apelación fue aceptada y la sanción quedó sin efecto.",
        link: "/sanciones",
        email: true,
      });
    }

    if (sanction?.targetTeamId) {
      await notifyTeamCaptains({
        teamId: sanction.targetTeamId,
        type: "sanction",
        title: "Se revocó una sanción al equipo",
        body: "La apelación fue aceptada y la sanción quedó sin efecto.",
        link: "/sanciones",
        email: true,
      });
    }
  }

  revalidatePath("/admin/sanciones");
  revalidatePath("/sanciones");
  revalidatePath("/tabla");
  redirect("/admin/sanciones?ok=3");
}
