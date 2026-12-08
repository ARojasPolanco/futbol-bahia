"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/db";
import { teams } from "@/db/schema";
import { isAdmin } from "@/lib/admin";
import { isAdminTeamStatus } from "@/lib/team";
import {
  notifyTeamCaptains,
  recordAudit,
} from "@/lib/reports-service";

export async function updateTeamStatus(formData: FormData) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  if (!isAdmin(session.user.email)) {
    redirect("/admin/equipos?error=permiso");
  }

  const teamId = String(formData.get("teamId") ?? "");
  const status = String(formData.get("status") ?? "");

  if (!teamId || !isAdminTeamStatus(status)) {
    redirect("/admin/equipos?error=datos");
  }

  const [team] = await db
    .select()
    .from(teams)
    .where(eq(teams.id, teamId))
    .limit(1);

  if (!team) {
    redirect("/admin/equipos?error=estado");
  }

  await db
    .update(teams)
    .set({ status, updatedAt: new Date() })
    .where(eq(teams.id, teamId));

  await recordAudit({
    actorUserId: session.user.id,
    action: "team.status_changed",
    entityType: "team",
    entityId: teamId,
    detail: status,
  });

  await notifyTeamCaptains({
    teamId,
    type: "team",
    title: "Cambió el estado de tu equipo",
    body: `El equipo pasó a estado ${status}.`,
    link: `/equipos/${team.slug}`,
  });

  revalidatePath("/admin/equipos");
  revalidatePath(`/equipos/${team.slug}`);
  revalidatePath("/equipo");
  redirect("/admin/equipos?ok=1");
}
