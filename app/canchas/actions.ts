"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/db";
import { venues } from "@/db/schema";
import { isVenueAdmin } from "@/lib/admin";
import { normalizeVenueFormats, validateVenueInput } from "@/lib/venue";

export type VenueFormState = {
  error: string;
  success?: string;
};

export async function createVenue(
  _previousState: VenueFormState,
  formData: FormData,
): Promise<VenueFormState> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  if (!isVenueAdmin(session.user.email)) {
    return { error: "No tenés permisos para crear canchas." };
  }

  const referencePriceRaw = String(
    formData.get("referencePrice") ?? "",
  ).trim();
  const referencePrice =
    referencePriceRaw === "" ? null : Number(referencePriceRaw);
  const input = {
    name: String(formData.get("name") ?? "").trim(),
    address: String(formData.get("address") ?? "").trim(),
    zone: String(formData.get("zone") ?? "").trim(),
    formats: normalizeVenueFormats(
      formData.getAll("formats").map((value) => String(value)),
    ),
    referencePrice,
  };
  const validationError = validateVenueInput(input);

  if (validationError) {
    return { error: validationError };
  }

  await db.insert(venues).values({
    name: input.name,
    address: input.address,
    zone: input.zone,
    formats: input.formats,
    phone: String(formData.get("phone") ?? "").trim() || null,
    mapsUrl: String(formData.get("mapsUrl") ?? "").trim() || null,
    referencePrice: input.referencePrice,
    bookingInstructions:
      String(formData.get("bookingInstructions") ?? "").trim() || null,
    createdBy: session.user.id,
  });

  revalidatePath("/admin/canchas");
  revalidatePath("/canchas");
  redirect("/admin/canchas");
}
