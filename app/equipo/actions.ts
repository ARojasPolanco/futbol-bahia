"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/db";
import {
  invitations,
  teamFormats,
  teamMemberships,
  teams,
  users,
} from "@/db/schema";
import { uploadTeamLogo } from "@/lib/cloudinary";
import { isUserSuspended } from "@/lib/sanctions-service";
import { trackEvent } from "@/lib/analytics";
import {
  canAddMember,
  generateInviteCode,
  getTeamLimits,
  getTeamStatus,
  normalizeInviteCode,
  normalizeTeamFormats,
  normalizeTeamName,
  slugifyTeamName,
  validateTeamFormats,
  validateTeamInput,
} from "@/lib/team";

export type TeamFormState = {
  error: string;
  success?: string;
};

export type InviteState = {
  error: string;
  success?: string;
};

async function getActiveMembership(userId: string) {
  const [membership] = await db
    .select()
    .from(teamMemberships)
    .where(
      and(
        eq(teamMemberships.userId, userId),
        eq(teamMemberships.status, "active"),
      ),
    )
    .limit(1);

  return membership ?? null;
}

async function getCaptainMembership(teamId: string, userId: string) {
  const [membership] = await db
    .select()
    .from(teamMemberships)
    .where(
      and(
        eq(teamMemberships.teamId, teamId),
        eq(teamMemberships.userId, userId),
        eq(teamMemberships.role, "captain"),
        eq(teamMemberships.status, "active"),
      ),
    )
    .limit(1);

  return membership ?? null;
}

async function getMemberCount(teamId: string) {
  const members = await db
    .select({ id: teamMemberships.id })
    .from(teamMemberships)
    .where(
      and(
        eq(teamMemberships.teamId, teamId),
        eq(teamMemberships.status, "active"),
      ),
    );

  return members.length;
}

async function findUniqueSlug(name: string, excludeTeamId?: string) {
  const base = slugifyTeamName(name);
  let slug = base;
  let suffix = 2;

  while (true) {
    const [existing] = await db
      .select({ id: teams.id })
      .from(teams)
      .where(eq(teams.slug, slug))
      .limit(1);

    if (!existing || existing.id === excludeTeamId) {
      return slug;
    }

    slug = `${base}-${suffix}`;
    suffix += 1;
  }
}

async function findUniqueInviteCode() {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const code = generateInviteCode();
    const [existing] = await db
      .select({ id: invitations.id })
      .from(invitations)
      .where(eq(invitations.code, code))
      .limit(1);

    if (!existing) {
      return code;
    }
  }

  throw new Error("No se pudo generar un código de invitación.");
}

async function syncTeamStatus(teamId: string) {
  const [team] = await db
    .select()
    .from(teams)
    .where(eq(teams.id, teamId))
    .limit(1);

  if (!team) {
    return;
  }

  const memberCount = await getMemberCount(teamId);
  const status = getTeamStatus(team.format, memberCount, team.status);

  if (status !== team.status) {
    await db
      .update(teams)
      .set({ status, updatedAt: new Date() })
      .where(eq(teams.id, teamId));
  }
}

export async function createTeam(
  _previousState: TeamFormState,
  formData: FormData,
): Promise<TeamFormState> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  if (!session.user.username) {
    redirect("/onboarding/username");
  }

  const existingMembership = await getActiveMembership(session.user.id);

  if (existingMembership) {
    return { error: "Ya pertenecés a un equipo." };
  }

  const input = {
    name: normalizeTeamName(String(formData.get("name") ?? "")),
    format: String(formData.get("format") ?? ""),
    zone: String(formData.get("zone") ?? "").trim(),
  };
  const validationError = validateTeamInput(input);

  if (validationError) {
    return { error: validationError };
  }

  const selectedFormats = normalizeTeamFormats(
    formData.getAll("formats").map((value) => String(value)),
  );
  const formats = Array.from(
    new Set([input.format, ...selectedFormats]),
  );
  const formatsError = validateTeamFormats(formats);

  if (formatsError) {
    return { error: formatsError };
  }

  let logoUrl: string | undefined;
  const logo = formData.get("logo");

  if (logo instanceof File && logo.size > 0) {
    try {
      logoUrl = await uploadTeamLogo(logo);
    } catch (error) {
      if (error instanceof Error && error.message === "CLOUDINARY_NOT_CONFIGURED") {
        return {
          error:
            "Cloudinary no está configurado. Creá el equipo sin logo o configurá las credenciales.",
        };
      }

      if (error instanceof Error && error.message === "FILE_TOO_LARGE") {
        return { error: "El logo no puede superar los 4 MB." };
      }

      if (error instanceof Error && error.message === "INVALID_FILE_TYPE") {
        return { error: "El archivo debe ser una imagen." };
      }

      return { error: "No pudimos subir el logo. Intentá de nuevo." };
    }
  }

  const slug = await findUniqueSlug(input.name);

  await db.transaction(async (tx) => {
    const [team] = await tx
      .insert(teams)
      .values({
        name: input.name,
        slug,
        format: input.format,
        zone: input.zone,
        logoUrl: logoUrl ?? null,
        status: "incomplete",
        createdBy: session.user.id,
      })
      .returning();

    await tx.insert(teamMemberships).values({
      teamId: team.id,
      userId: session.user.id,
      role: "captain",
      status: "active",
    });

    await tx.insert(teamFormats).values(
      formats.map((format) => ({
        teamId: team.id,
        format,
        status: "active",
      })),
    );
  });

  await trackEvent({
    name: "team.created",
    userId: session.user.id,
    metadata: { format: input.format },
  });

  revalidatePath("/equipo");
  redirect("/equipo");
}

export async function updateTeam(
  _previousState: TeamFormState,
  formData: FormData,
): Promise<TeamFormState> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  const teamId = String(formData.get("teamId") ?? "");
  const captain = await getCaptainMembership(teamId, session.user.id);

  if (!captain) {
    return { error: "No tenés permisos para editar este equipo." };
  }

  const input = {
    name: normalizeTeamName(String(formData.get("name") ?? "")),
    format: String(formData.get("format") ?? ""),
    zone: String(formData.get("zone") ?? "").trim(),
  };
  const validationError = validateTeamInput(input);

  if (validationError) {
    return { error: validationError };
  }

  const selectedFormats = normalizeTeamFormats(
    formData.getAll("formats").map((value) => String(value)),
  );
  const formats = Array.from(
    new Set([input.format, ...selectedFormats]),
  );
  const formatsError = validateTeamFormats(formats);

  if (formatsError) {
    return { error: formatsError };
  }

  const [team] = await db
    .select()
    .from(teams)
    .where(eq(teams.id, teamId))
    .limit(1);

  if (!team) {
    return { error: "El equipo no existe." };
  }

  let logoUrl = team.logoUrl;
  const logo = formData.get("logo");

  if (logo instanceof File && logo.size > 0) {
    try {
      logoUrl = await uploadTeamLogo(logo);
    } catch (error) {
      if (error instanceof Error && error.message === "CLOUDINARY_NOT_CONFIGURED") {
        return {
          error:
            "Cloudinary no está configurado. Guardá sin logo o configurá las credenciales.",
        };
      }

      if (error instanceof Error && error.message === "FILE_TOO_LARGE") {
        return { error: "El logo no puede superar los 4 MB." };
      }

      if (error instanceof Error && error.message === "INVALID_FILE_TYPE") {
        return { error: "El archivo debe ser una imagen." };
      }

      return { error: "No pudimos subir el logo. Intentá de nuevo." };
    }
  }

  const slug =
    team.name === input.name
      ? team.slug
      : await findUniqueSlug(input.name, team.id);
  const memberCount = await getMemberCount(team.id);
  const status = getTeamStatus(input.format, memberCount, team.status);

  await db.transaction(async (tx) => {
    await tx
      .update(teams)
      .set({
        name: input.name,
        slug,
        format: input.format,
        zone: input.zone,
        logoUrl,
        status,
        updatedAt: new Date(),
      })
      .where(eq(teams.id, team.id));

    await tx
      .delete(teamFormats)
      .where(eq(teamFormats.teamId, team.id));

    await tx.insert(teamFormats).values(
      formats.map((format) => ({
        teamId: team.id,
        format,
        status: "active",
      })),
    );
  });

  revalidatePath("/equipo");
  revalidatePath(`/equipos/${slug}`);
  redirect("/equipo");
}

export async function invitePlayer(
  _previousState: InviteState,
  formData: FormData,
): Promise<InviteState> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  const teamId = String(formData.get("teamId") ?? "");
  const captain = await getCaptainMembership(teamId, session.user.id);

  if (!captain) {
    return { error: "No tenés permisos para invitar jugadores." };
  }

  const [team] = await db
    .select()
    .from(teams)
    .where(eq(teams.id, teamId))
    .limit(1);

  if (!team) {
    return { error: "El equipo no existe." };
  }

  if (team.status === "suspended" || team.status === "archived") {
    return { error: "El equipo no puede recibir invitaciones en este momento." };
  }

  const memberCount = await getMemberCount(team.id);

  if (!canAddMember(team.format, memberCount)) {
    return {
      error: `El equipo ya tiene el máximo de ${getTeamLimits(team.format).max} jugadores para ${team.format}.`,
    };
  }

  const [usernamePart, hashtagPart] = String(formData.get("query") ?? "")
    .replace(/^@/, "")
    .split("#");
  const username = usernamePart.trim().toLowerCase();
  const hashtag = hashtagPart?.trim().toUpperCase();

  if (!username) {
    return { error: "Ingresá un nombre de usuario." };
  }

  const [targetUser] = await db
    .select()
    .from(users)
    .where(
      and(
        eq(users.username, username),
        ...(hashtag ? [eq(users.hashtag, hashtag)] : []),
      ),
    )
    .limit(1);

  if (!targetUser) {
    return { error: "No encontramos a ese jugador." };
  }

  if (targetUser.id === session.user.id) {
    return { error: "No podés invitarte a vos mismo." };
  }

  const targetMembership = await getActiveMembership(targetUser.id);

  if (targetMembership) {
    return { error: "Ese jugador ya pertenece a un equipo." };
  }

  if (await isUserSuspended(targetUser.id)) {
    return {
      error: "Ese jugador tiene una suspensión activa y no puede recibir invitaciones.",
    };
  }

  const [existingInvite] = await db
    .select()
    .from(invitations)
    .where(
      and(
        eq(invitations.teamId, team.id),
        eq(invitations.recipientUserId, targetUser.id),
        eq(invitations.status, "pending"),
      ),
    )
    .limit(1);

  if (existingInvite) {
    return { error: "Ya hay una invitación pendiente para ese jugador." };
  }

  const code = await findUniqueInviteCode();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await db.insert(invitations).values({
    code,
    type: "team",
    teamId: team.id,
    inviterId: session.user.id,
    recipientUserId: targetUser.id,
    status: "pending",
    expiresAt,
  });

  revalidatePath("/equipo");
  revalidatePath("/invitaciones");

  return {
    error: "",
    success: `Invitación enviada a @${targetUser.username}#${targetUser.hashtag ?? "FUTB"}.`,
  };
}

export async function createRegistrationInvite(
  _previousState: InviteState,
  formData: FormData,
): Promise<InviteState> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  const teamId = String(formData.get("teamId") ?? "");
  const captain = await getCaptainMembership(teamId, session.user.id);

  if (!captain) {
    return { error: "No tenés permisos para generar invitaciones." };
  }

  const [team] = await db
    .select()
    .from(teams)
    .where(eq(teams.id, teamId))
    .limit(1);

  if (!team || team.status === "suspended" || team.status === "archived") {
    return { error: "El equipo no puede generar invitaciones en este momento." };
  }

  const code = await findUniqueInviteCode();
  const expiresAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

  await db.insert(invitations).values({
    code,
    type: "registration",
    teamId,
    inviterId: session.user.id,
    status: "pending",
    expiresAt,
  });

  revalidatePath("/equipo");

  return { error: "", success: "Link de registro generado." };
}

export async function revokeInvitation(formData: FormData) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  const invitationId = String(formData.get("invitationId") ?? "");
  const [invitation] = await db
    .select()
    .from(invitations)
    .where(eq(invitations.id, invitationId))
    .limit(1);

  if (!invitation) {
    redirect("/equipo");
  }

  const captain = await getCaptainMembership(
    invitation.teamId,
    session.user.id,
  );

  if (!captain) {
    redirect("/equipo");
  }

  await db
    .update(invitations)
    .set({ status: "revoked" })
    .where(eq(invitations.id, invitation.id));

  revalidatePath("/equipo");
  redirect("/equipo");
}

export async function acceptInvitation(formData: FormData) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  const invitationId = String(formData.get("invitationId") ?? "");
  const [invitation] = await db
    .select()
    .from(invitations)
    .where(eq(invitations.id, invitationId))
    .limit(1);

  if (
    !invitation ||
    invitation.status !== "pending" ||
    invitation.type !== "team"
  ) {
    redirect("/invitaciones?error=invalid");
  }

  if (invitation.expiresAt.getTime() < Date.now()) {
    await db
      .update(invitations)
      .set({ status: "expired" })
      .where(eq(invitations.id, invitation.id));
    redirect("/invitaciones?error=expired");
  }

  if (await isUserSuspended(session.user.id)) {
    redirect("/invitaciones?error=suspended");
  }

  if (
    invitation.type === "team" &&
    invitation.recipientUserId !== session.user.id
  ) {
    redirect("/invitaciones?error=invalid");
  }

  const existingMembership = await getActiveMembership(session.user.id);

  if (existingMembership) {
    redirect("/equipo");
  }

  const [team] = await db
    .select()
    .from(teams)
    .where(eq(teams.id, invitation.teamId))
    .limit(1);

  if (
    !team ||
    team.status === "suspended" ||
    team.status === "archived"
  ) {
    redirect("/invitaciones?error=invalid");
  }

  const memberCount = await getMemberCount(team.id);

  if (!canAddMember(team.format, memberCount)) {
    redirect("/invitaciones?error=full");
  }

  await db.transaction(async (tx) => {
    await tx.insert(teamMemberships).values({
      teamId: team.id,
      userId: session.user.id,
      role: "player",
      status: "active",
    });

    await tx
      .update(invitations)
      .set({
        status: "accepted",
        acceptedAt: new Date(),
        recipientUserId: session.user.id,
      })
      .where(eq(invitations.id, invitation.id));
  });

  await syncTeamStatus(team.id);

  revalidatePath("/equipo");
  revalidatePath("/invitaciones");
  redirect("/equipo");
}

export async function rejectInvitation(formData: FormData) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  const invitationId = String(formData.get("invitationId") ?? "");
  const [invitation] = await db
    .select()
    .from(invitations)
    .where(eq(invitations.id, invitationId))
    .limit(1);

  if (!invitation || invitation.recipientUserId !== session.user.id) {
    redirect("/invitaciones");
  }

  await db
    .update(invitations)
    .set({ status: "rejected" })
    .where(eq(invitations.id, invitation.id));

  revalidatePath("/invitaciones");
  redirect("/invitaciones");
}

export async function joinViaInvite(formData: FormData) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  const code = normalizeInviteCode(String(formData.get("code") ?? ""));
  const [invitation] = await db
    .select()
    .from(invitations)
    .where(eq(invitations.code, code))
    .limit(1);

  if (
    !invitation ||
    invitation.status !== "pending" ||
    invitation.type !== "registration" ||
    invitation.expiresAt.getTime() < Date.now()
  ) {
    redirect(`/invitar/${code}?error=invalid`);
  }

  if (await isUserSuspended(session.user.id)) {
    redirect(`/invitar/${code}?error=suspended`);
  }

  const existingMembership = await getActiveMembership(session.user.id);

  if (existingMembership) {
    redirect("/equipo");
  }

  const [team] = await db
    .select()
    .from(teams)
    .where(eq(teams.id, invitation.teamId))
    .limit(1);

  if (
    !team ||
    team.status === "suspended" ||
    team.status === "archived"
  ) {
    redirect(`/invitar/${code}?error=invalid`);
  }

  const memberCount = await getMemberCount(team.id);

  if (!canAddMember(team.format, memberCount)) {
    redirect(`/invitar/${code}?error=full`);
  }

  await db.transaction(async (tx) => {
    await tx.insert(teamMemberships).values({
      teamId: team.id,
      userId: session.user.id,
      role: "player",
      status: "active",
    });

    await tx
      .update(invitations)
      .set({
        status: "accepted",
        acceptedAt: new Date(),
        recipientUserId: session.user.id,
      })
      .where(eq(invitations.id, invitation.id));
  });

  await syncTeamStatus(team.id);

  revalidatePath("/equipo");
  redirect("/equipo");
}

export async function removeMember(formData: FormData) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  const membershipId = String(formData.get("membershipId") ?? "");
  const [membership] = await db
    .select()
    .from(teamMemberships)
    .where(eq(teamMemberships.id, membershipId))
    .limit(1);

  if (!membership) {
    redirect("/equipo");
  }

  const captain = await getCaptainMembership(
    membership.teamId,
    session.user.id,
  );

  if (!captain || membership.userId === session.user.id) {
    redirect("/equipo");
  }

  await db
    .update(teamMemberships)
    .set({ status: "removed", leftAt: new Date() })
    .where(eq(teamMemberships.id, membership.id));

  await syncTeamStatus(membership.teamId);

  revalidatePath("/equipo");
  redirect("/equipo");
}

export async function setSubcaptain(formData: FormData) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  const membershipId = String(formData.get("membershipId") ?? "");
  const [membership] = await db
    .select()
    .from(teamMemberships)
    .where(eq(teamMemberships.id, membershipId))
    .limit(1);

  if (!membership) {
    redirect("/equipo");
  }

  const captain = await getCaptainMembership(
    membership.teamId,
    session.user.id,
  );

  if (!captain || membership.userId === session.user.id) {
    redirect("/equipo");
  }

  await db.transaction(async (tx) => {
    await tx
      .update(teamMemberships)
      .set({ role: "player" })
      .where(
        and(
          eq(teamMemberships.teamId, membership.teamId),
          eq(teamMemberships.role, "subcaptain"),
          eq(teamMemberships.status, "active"),
        ),
      );

    await tx
      .update(teamMemberships)
      .set({ role: "subcaptain" })
      .where(eq(teamMemberships.id, membership.id));
  });

  revalidatePath("/equipo");
  redirect("/equipo");
}
