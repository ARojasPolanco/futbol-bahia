"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/db";
import { seasons } from "@/db/schema";
import { isAdmin } from "@/lib/admin";
import { closeSeasonWithAwards } from "@/lib/results-service";

export type SeasonFormState = {
  error: string;
  success?: string;
};

export async function createSeason(
  _previousState: SeasonFormState,
  formData: FormData,
): Promise<SeasonFormState> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  if (!isAdmin(session.user.email)) {
    return { error: "No tenés permisos para crear temporadas." };
  }

  const name = String(formData.get("name") ?? "").trim();
  const startsAtValue = String(formData.get("startsAt") ?? "");
  const endsAtValue = String(formData.get("endsAt") ?? "");
  const startsAt = new Date(`${startsAtValue}T00:00:00`);
  const endsAt = new Date(`${endsAtValue}T23:59:59`);

  if (name.length < 3) {
    return { error: "El nombre de la temporada debe tener al menos 3 caracteres." };
  }

  if (
    Number.isNaN(startsAt.getTime()) ||
    Number.isNaN(endsAt.getTime())
  ) {
    return { error: "Ingresá fechas válidas." };
  }

  if (endsAt <= startsAt) {
    return { error: "La fecha de cierre tiene que ser posterior al inicio." };
  }

  await db
    .update(seasons)
    .set({ status: "archived" })
    .where(eq(seasons.status, "active"));

  await db.insert(seasons).values({
    name,
    startsAt,
    endsAt,
    status: "active",
    createdBy: session.user.id,
  });

  revalidatePath("/admin/temporada");
  revalidatePath("/tabla");
  redirect("/admin/temporada");
}

export async function closeActiveSeason(formData: FormData) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  if (!isAdmin(session.user.email)) {
    redirect("/admin/temporada");
  }

  const seasonId = String(formData.get("seasonId") ?? "");

  if (!seasonId) {
    redirect("/admin/temporada");
  }

  await closeSeasonWithAwards(seasonId);

  revalidatePath("/admin/temporada");
  revalidatePath("/tabla");
  revalidatePath("/palmares");
  redirect("/admin/temporada");
}
