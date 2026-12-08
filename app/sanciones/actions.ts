"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import {
  canAppealSanction,
  createAppeal,
} from "@/lib/sanctions-service";
import { notifyUser, recordAudit } from "@/lib/reports-service";

export async function createAppealAction(formData: FormData) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  const sanctionId = String(formData.get("sanctionId") ?? "");
  const reason = String(formData.get("reason") ?? "").trim();

  if (reason.length < 10) {
    redirect("/sanciones?error=motivo");
  }

  const sanction = await canAppealSanction(sanctionId, session.user.id);

  if (!sanction) {
    redirect("/sanciones?error=estado");
  }

  const appealId = await createAppeal({
    sanctionId,
    userId: session.user.id,
    reason,
  });

  await recordAudit({
    actorUserId: session.user.id,
    action: "appeal.created",
    entityType: "appeal",
    entityId: appealId,
    detail: `Sanción ${sanctionId}`,
  });

  if (sanction.createdBy) {
    await notifyUser({
      userId: sanction.createdBy,
      type: "appeal",
      title: "Nueva apelación",
      body: reason,
      link: "/admin/sanciones",
    });
  }

  revalidatePath("/sanciones");
  revalidatePath("/admin/sanciones");
  redirect("/sanciones?ok=1");
}
