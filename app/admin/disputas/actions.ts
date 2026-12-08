"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { isAdmin } from "@/lib/admin";
import { validateResultInput, type DisputeResolution } from "@/lib/result";
import { resolveDisputedResult } from "@/lib/results-service";

const RESOLUTIONS: DisputeResolution[] = ["upheld", "corrected", "annulled"];

export async function resolveDispute(formData: FormData) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  if (!isAdmin(session.user.email)) {
    redirect("/admin/disputas?error=permiso");
  }

  const resultId = String(formData.get("resultId") ?? "");
  const rawResolution = String(formData.get("resolution") ?? "");
  const homeScore = Number(formData.get("homeScore") ?? 0);
  const awayScore = Number(formData.get("awayScore") ?? 0);
  const note = String(formData.get("note") ?? "").trim();

  if (
    !resultId ||
    !RESOLUTIONS.includes(rawResolution as DisputeResolution)
  ) {
    redirect("/admin/disputas?error=datos");
  }

  const resolution = rawResolution as DisputeResolution;

  if (
    resolution !== "annulled" &&
    validateResultInput(homeScore, awayScore)
  ) {
    redirect("/admin/disputas?error=marcador");
  }

  const resolved = await resolveDisputedResult({
    resultId,
    resolution,
    homeScore,
    awayScore,
    note: note || null,
    adminId: session.user.id,
  });

  revalidatePath("/admin/disputas");
  revalidatePath("/tabla");
  revalidatePath("/goleadores");
  revalidatePath("/podios");

  redirect(
    resolved
      ? "/admin/disputas?ok=1"
      : "/admin/disputas?error=estado",
  );
}
