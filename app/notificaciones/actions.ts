"use server";

import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { markNotificationsRead } from "@/lib/reports-service";

export async function markAllNotificationsRead() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  await markNotificationsRead(session.user.id);
  redirect("/notificaciones");
}
