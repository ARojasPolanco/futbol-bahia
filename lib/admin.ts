export function isAdmin(email: string | null | undefined): boolean {
  if (!email) {
    return false;
  }

  const admins = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);

  return admins.includes(email.toLowerCase());
}

export const isVenueAdmin = isAdmin;
