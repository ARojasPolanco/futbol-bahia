"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/db";
import { users } from "@/db/schema";
import { uploadProfilePhoto } from "@/lib/cloudinary";
import { trackEvent } from "@/lib/analytics";
import { parseProfileFormData, validateProfile } from "@/lib/profile";

export type ProfileState = {
  error: string;
};

export async function saveProfile(
  _previousState: ProfileState,
  formData: FormData,
): Promise<ProfileState> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  const input = parseProfileFormData(formData);
  const validationError = validateProfile(input);

  if (validationError) {
    return { error: validationError };
  }

  let profilePhotoUrl: string | undefined;
  const photo = formData.get("photo");

  if (photo instanceof File && photo.size > 0) {
    try {
      profilePhotoUrl = await uploadProfilePhoto(photo);
    } catch (error) {
      if (error instanceof Error && error.message === "CLOUDINARY_NOT_CONFIGURED") {
        return {
          error:
            "Cloudinary no está configurado. Guardá sin foto o configurá las credenciales.",
        };
      }

      if (error instanceof Error && error.message === "FILE_TOO_LARGE") {
        return { error: "La foto no puede superar los 4 MB." };
      }

      if (error instanceof Error && error.message === "INVALID_FILE_TYPE") {
        return { error: "El archivo debe ser una imagen." };
      }

      return { error: "No pudimos subir la foto. Intentá de nuevo." };
    }
  }

  await db
    .update(users)
    .set({
      name: input.name,
      birthdate: input.birthdate,
      foot: input.foot,
      positions: input.positions,
      playFormat: input.playFormat,
      level: input.level,
      zone: input.zone,
      availability: input.availability,
      bio: input.bio || null,
      ...(profilePhotoUrl
        ? {
            profilePhotoUrl,
            image: profilePhotoUrl,
          }
        : {}),
      updatedAt: new Date(),
    })
    .where(eq(users.id, session.user.id));

  await trackEvent({
    name: "profile.completed",
    userId: session.user.id,
  });

  redirect("/cuenta?perfil=ok");
}
