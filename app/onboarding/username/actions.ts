"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/db";
import { users } from "@/db/schema";
import {
  normalizeUsername,
  resolveHashtag,
  validateHashtag,
  validateUsername,
} from "@/lib/username";
import { safeNextPath } from "@/lib/redirects";

export type UsernameState = {
  error: string;
};

export async function saveUsername(
  _previousState: UsernameState,
  formData: FormData,
): Promise<UsernameState> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  if (session.user.username) {
    redirect(safeNextPath(String(formData.get("next") ?? ""), "/cuenta"));
  }

  const username = normalizeUsername(String(formData.get("username") ?? ""));
  const hashtagInput = String(formData.get("hashtag") ?? "");
  const usernameError = validateUsername(username);
  const hashtagError = validateHashtag(hashtagInput);

  if (usernameError) {
    return { error: usernameError };
  }

  if (hashtagError) {
    return { error: hashtagError };
  }

  if (formData.get("acceptTerms") !== "on") {
    return {
      error:
        "Tenés que aceptar los términos y confirmar que tenés 18 años o más.",
    };
  }

  const [existingUser] = await db
    .select()
    .from(users)
    .where(eq(users.username, username))
    .limit(1);

  if (existingUser && existingUser.id !== session.user.id) {
    return { error: "Ese nombre de usuario ya está en uso." };
  }

  await db
    .update(users)
    .set({
      username,
      hashtag: resolveHashtag(hashtagInput),
      termsAcceptedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(users.id, session.user.id));

  redirect(safeNextPath(String(formData.get("next") ?? ""), "/cuenta"));
}
