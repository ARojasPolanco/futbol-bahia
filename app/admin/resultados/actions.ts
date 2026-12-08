"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { isAdmin } from "@/lib/admin";
import { validateResultInput } from "@/lib/result";
import { correctValidatedResult } from "@/lib/results-service";

export async function correctResult(formData: FormData) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  if (!isAdmin(session.user.email)) {
    redirect("/admin/resultados?error=permiso");
  }

  const resultId = String(formData.get("resultId") ?? "");
  const homeScore = Number(formData.get("homeScore") ?? 0);
  const awayScore = Number(formData.get("awayScore") ?? 0);
  const reason = String(formData.get("reason") ?? "").trim();

  if (!resultId) {
    redirect("/admin/resultados?error=datos");
  }

  if (validateResultInput(homeScore, awayScore)) {
    redirect("/admin/resultados?error=marcador");
  }

  if (reason.length < 5) {
    redirect("/admin/resultados?error=motivo");
  }

  const corrected = await correctValidatedResult({
    resultId,
    homeScore,
    awayScore,
    reason,
    adminId: session.user.id,
  });

  revalidatePath("/admin/resultados");
  revalidatePath("/tabla");
  revalidatePath("/goleadores");

  redirect(
    corrected
      ? "/admin/resultados?ok=1"
      : "/admin/resultados?error=estado",
  );
}
