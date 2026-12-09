"use server";

import { signIn, signOut } from "@/auth";
import { redirect } from "next/navigation";

function onboardingRedirect(formData?: FormData): string {
  const next = formData?.get("next");

  if (typeof next === "string" && next.startsWith("/") && !next.startsWith("//")) {
    return `/onboarding/username?next=${encodeURIComponent(next)}`;
  }

  return "/onboarding/username";
}

export async function signInWithGoogle(formData: FormData) {
  await signIn("google", {
    redirectTo: onboardingRedirect(formData),
  });
}

export async function signInWithDev(formData: FormData) {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const name = String(formData.get("name") ?? "").trim();

  if (formData.get("acceptTerms") !== "on") {
    redirect("/?error=terms");
  }

  await signIn("credentials", {
    email,
    name,
    redirectTo: onboardingRedirect(formData),
  });
}

export async function signOutAction() {
  await signOut({
    redirectTo: "/",
  });
}
