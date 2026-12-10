"use server";

import { and, eq, inArray, ne, or } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/db";
import {
  matchApplications,
  matchEvents,
  matchGuests,
  matchInvites,
  matchPlayerInvites,
  matchPlayers,
  matchResults,
  matches,
  teamFormats,
  teamMemberships,
  teams,
  users,
  venues,
} from "@/db/schema";
import {
  isSameDay,
  isWithinMatchCutoff,
  validateMatchInput,
} from "@/lib/match";
import { getTeamLimits } from "@/lib/team";
import {
  confirmResultById,
  getActiveSeason,
} from "@/lib/results-service";
import { validateResultInput } from "@/lib/result";
import { validateGoalAttribution } from "@/lib/scorers";
import { uploadDisputeEvidence } from "@/lib/cloudinary";
import { trackEvent } from "@/lib/analytics";
import {
  getSuspendedUserIds,
  getUserBlockStatus,
  isUserSuspended,
} from "@/lib/sanctions-service";

export type MatchFormState = {
  error: string;
  success?: string;
};

export type ApplicationState = {
  error: string;
  success?: string;
};

export type GuestState = {
  error: string;
  success?: string;
};

export type MatchInviteState = {
  error: string;
  success?: string;
};

export type FreeAgentInviteState = {
  error: string;
  success?: string;
};

export type RescheduleState = {
  error: string;
  success?: string;
};

export type ResultFormState = {
  error: string;
  success?: string;
};

export type DisputeState = {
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

async function getTeamBlockStatus(userId: string) {
  const rows = await db
    .select({ teamId: teamMemberships.teamId })
    .from(teamMemberships)
    .where(
      and(
        eq(teamMemberships.userId, userId),
        eq(teamMemberships.status, "active"),
      ),
    );

  return getUserBlockStatus(
    userId,
    rows.map((row) => row.teamId),
  );
}

async function getMatchOperator(teamId: string, userId: string) {
  const [membership] = await db
    .select()
    .from(teamMemberships)
    .where(
      and(
        eq(teamMemberships.teamId, teamId),
        eq(teamMemberships.userId, userId),
        eq(teamMemberships.status, "active"),
      ),
    )
    .limit(1);

  if (
    !membership ||
    (membership.role !== "captain" && membership.role !== "subcaptain")
  ) {
    return null;
  }

  return membership;
}

async function hasVenueConflict(
  venueId: string,
  scheduledAt: Date,
  durationMinutes: number,
  excludeMatchId?: string,
) {
  const candidates = await db
    .select()
    .from(matches)
    .where(
      and(
        eq(matches.venueId, venueId),
        ne(matches.status, "cancelled"),
        ...(excludeMatchId ? [ne(matches.id, excludeMatchId)] : []),
      ),
    );

  return candidates.some((match) => {
    const existingStart = match.scheduledAt.getTime();
    const existingEnd = existingStart + match.durationMinutes * 60 * 1000;
    const newStart = scheduledAt.getTime();
    const newEnd = newStart + durationMinutes * 60 * 1000;

    return newStart < existingEnd && newEnd > existingStart;
  });
}

async function hasTeamConflict(
  teamId: string,
  scheduledAt: Date,
  durationMinutes: number,
  excludeMatchId?: string,
) {
  const candidates = await db
    .select()
    .from(matches)
    .where(
      and(
        ne(matches.status, "cancelled"),
        or(
          eq(matches.creatorTeamId, teamId),
          eq(matches.opponentTeamId, teamId),
        ),
        ...(excludeMatchId ? [ne(matches.id, excludeMatchId)] : []),
      ),
    );

  return candidates.some((match) => {
    const existingStart = match.scheduledAt.getTime();
    const existingEnd = existingStart + match.durationMinutes * 60 * 1000;
    const newStart = scheduledAt.getTime();
    const newEnd = newStart + durationMinutes * 60 * 1000;

    return newStart < existingEnd && newEnd > existingStart;
  });
}

async function getActiveTeamMemberCount(teamId: string) {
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

async function isTeamEnrolledInFormat(teamId: string, format: string) {
  const [row] = await db
    .select({ id: teamFormats.id })
    .from(teamFormats)
    .where(
      and(
        eq(teamFormats.teamId, teamId),
        eq(teamFormats.format, format),
        eq(teamFormats.status, "active"),
      ),
    )
    .limit(1);

  return Boolean(row);
}

async function areBothTeamsEligibleForFormat(
  teamAId: string,
  teamBId: string,
  format: string,
) {
  const [teamA, teamB] = await Promise.all([
    isTeamEnrolledInFormat(teamAId, format),
    isTeamEnrolledInFormat(teamBId, format),
  ]);

  if (!teamA || !teamB) {
    return false;
  }

  const [countA, countB] = await Promise.all([
    getActiveTeamMemberCount(teamAId),
    getActiveTeamMemberCount(teamBId),
  ]);
  const limits = getTeamLimits(format);

  return countA >= limits.min && countB >= limits.min;
}

async function getOperatorTeamForMatch(
  match: typeof matches.$inferSelect,
  userId: string,
) {
  const candidates = [
    match.creatorTeamId,
    match.opponentTeamId,
  ].filter(Boolean) as string[];

  for (const teamId of candidates) {
    const operator = await getMatchOperator(teamId, userId);

    if (operator) {
      return teamId;
    }
  }

  return null;
}

async function isFreeAgent(userId: string) {
  const membership = await getActiveMembership(userId);
  return !membership;
}

export async function createMatch(
  _previousState: MatchFormState,
  formData: FormData,
): Promise<MatchFormState> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  if (!session.user.username) {
    redirect("/onboarding/username");
  }

  const blockStatus = await getTeamBlockStatus(session.user.id);

  if (blockStatus.teamActions) {
    return {
      error: "Tenés una sanción activa que bloquea crear o gestionar partidos.",
    };
  }

  const membership = await getActiveMembership(session.user.id);

  if (!membership) {
    return { error: "Primero tenés que pertenecer a un equipo." };
  }

  const operator = await getMatchOperator(membership.teamId, session.user.id);

  if (!operator) {
    return { error: "Solo el capitán o subcapitán pueden crear partidos." };
  }

  const [team] = await db
    .select()
    .from(teams)
    .where(eq(teams.id, membership.teamId))
    .limit(1);

  if (!team) {
    return { error: "El equipo no existe." };
  }

  if (team.status === "suspended" || team.status === "archived") {
    return { error: "El equipo no puede crear partidos en este momento." };
  }

  const pricePerTeam = Number(formData.get("pricePerTeam") ?? 0);
  const scheduledAtValue = String(formData.get("scheduledAt") ?? "");
  const input = {
    venueId: String(formData.get("venueId") ?? ""),
    format: String(formData.get("format") ?? ""),
    scheduledAt: scheduledAtValue,
    pricePerTeam,
    level: String(formData.get("level") ?? ""),
    gender: String(formData.get("gender") ?? ""),
    bookingDeclared: formData.get("bookingDeclared") === "on",
    notes: String(formData.get("notes") ?? "").trim(),
  };
  const validationError = validateMatchInput(input);

  if (validationError) {
    return { error: validationError };
  }

  if (!(await isTeamEnrolledInFormat(team.id, input.format))) {
    return {
      error: `El equipo no está habilitado para competir en ${input.format}.`,
    };
  }

  const [venue] = await db
    .select()
    .from(venues)
    .where(and(eq(venues.id, input.venueId), eq(venues.status, "active")))
    .limit(1);

  if (!venue) {
    return { error: "La cancha elegida no está disponible." };
  }

  const scheduledAt = new Date(input.scheduledAt);
  const activeSeason = await getActiveSeason();

  if (await hasTeamConflict(team.id, scheduledAt, 60)) {
    return {
      error: "Tu equipo ya tiene otro partido en ese horario.",
    };
  }

  const [match] = await db
    .insert(matches)
    .values({
      seasonId: activeSeason?.id ?? null,
      creatorTeamId: team.id,
      creatorUserId: session.user.id,
      venueId: venue.id,
      venueNameSnapshot: venue.name,
      courtLabel: String(formData.get("courtLabel") ?? "").trim() || null,
      format: input.format,
      scheduledAt,
      durationMinutes: 60,
      pricePerTeam: Math.round(input.pricePerTeam),
      level: input.level,
      gender: input.gender,
      visibility: "open",
      status: "published_open",
      isOfficial: false,
      bookingDeclared: true,
      notes: input.notes || null,
    })
    .returning();

  const conflict = await hasVenueConflict(
    venue.id,
    scheduledAt,
    60,
    match.id,
  );

  await trackEvent({
    name: "match.created",
    userId: session.user.id,
    metadata: { matchId: match.id, format: input.format },
  });

  revalidatePath("/partidos");
  redirect(`/partidos/${match.id}${conflict ? "?warning=duplicate" : ""}`);
}

export async function applyToMatch(
  _previousState: ApplicationState,
  formData: FormData,
): Promise<ApplicationState> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  const blockStatus = await getTeamBlockStatus(session.user.id);

  if (blockStatus.teamActions) {
    return {
      error: "Tenés una sanción activa que bloquea postular tu equipo.",
    };
  }

  const matchId = String(formData.get("matchId") ?? "");
  const membership = await getActiveMembership(session.user.id);

  if (!membership) {
    return { error: "Primero tenés que pertenecer a un equipo." };
  }

  const operator = await getMatchOperator(membership.teamId, session.user.id);

  if (!operator) {
    return { error: "Solo el capitán o subcapitán pueden postular al equipo." };
  }

  const [applicantTeam] = await db
    .select({ status: teams.status })
    .from(teams)
    .where(eq(teams.id, membership.teamId))
    .limit(1);

  if (
    !applicantTeam ||
    applicantTeam.status === "suspended" ||
    applicantTeam.status === "archived"
  ) {
    return { error: "El equipo no puede postularse en este momento." };
  }

  const [match] = await db
    .select()
    .from(matches)
    .where(eq(matches.id, matchId))
    .limit(1);

  if (!match || match.status !== "published_open") {
    return { error: "El partido ya no está buscando rival." };
  }

  if (match.creatorTeamId === membership.teamId) {
    return { error: "No podés postular a tu propio equipo." };
  }

  if (!(await isTeamEnrolledInFormat(membership.teamId, match.format))) {
    return {
      error: `El equipo no está habilitado para competir en ${match.format}.`,
    };
  }

  if (isWithinMatchCutoff(match.scheduledAt, 3)) {
    return { error: "El partido está a menos de 3 horas. Ya no se puede postular." };
  }

  if (
    await hasTeamConflict(
      membership.teamId,
      match.scheduledAt,
      match.durationMinutes,
      match.id,
    )
  ) {
    return { error: "Tu equipo ya tiene otro partido en ese horario." };
  }

  const [existing] = await db
    .select()
    .from(matchApplications)
    .where(
      and(
        eq(matchApplications.matchId, match.id),
        eq(matchApplications.applicantTeamId, membership.teamId),
      ),
    )
    .limit(1);

  if (existing) {
    return { error: "Tu equipo ya se postuló a este partido." };
  }

  await db.insert(matchApplications).values({
    matchId: match.id,
    applicantTeamId: membership.teamId,
    applicantUserId: session.user.id,
    message: String(formData.get("message") ?? "").trim() || null,
    status: "pending",
  });

  revalidatePath(`/partidos/${match.id}`);
  revalidatePath("/partidos");

  return { error: "", success: "Postulación enviada." };
}

export async function acceptApplication(formData: FormData) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  const applicationId = String(formData.get("applicationId") ?? "");
  const [application] = await db
    .select()
    .from(matchApplications)
    .where(eq(matchApplications.id, applicationId))
    .limit(1);

  if (!application || application.status !== "pending") {
    redirect("/partidos");
  }

  const [match] = await db
    .select()
    .from(matches)
    .where(eq(matches.id, application.matchId))
    .limit(1);

  if (!match || match.status !== "published_open") {
    redirect(`/partidos/${application.matchId}`);
  }

  const operator = await getMatchOperator(match.creatorTeamId, session.user.id);

  if (!operator) {
    redirect(`/partidos/${match.id}`);
  }

  if (
    await hasTeamConflict(
      application.applicantTeamId,
      match.scheduledAt,
      match.durationMinutes,
      match.id,
    )
  ) {
    redirect(`/partidos/${match.id}?error=conflict`);
  }

  const isOfficial = await areBothTeamsEligibleForFormat(
    match.creatorTeamId,
    application.applicantTeamId,
    match.format,
  );

  await db.transaction(async (tx) => {
    await tx
      .update(matches)
      .set({
        opponentTeamId: application.applicantTeamId,
        status: "confirmed",
        isOfficial,
        updatedAt: new Date(),
      })
      .where(eq(matches.id, match.id));

    await tx
      .update(matchApplications)
      .set({ status: "accepted", resolvedAt: new Date() })
      .where(eq(matchApplications.id, application.id));

    await tx
      .update(matchApplications)
      .set({ status: "rejected", resolvedAt: new Date() })
      .where(
        and(
          eq(matchApplications.matchId, match.id),
          eq(matchApplications.status, "pending"),
          ne(matchApplications.id, application.id),
        ),
      );

    await tx
      .update(matchInvites)
      .set({ status: "rejected", resolvedAt: new Date() })
      .where(
        and(
          eq(matchInvites.matchId, match.id),
          eq(matchInvites.status, "pending"),
        ),
      );
  });

  revalidatePath(`/partidos/${match.id}`);
  revalidatePath("/partidos");
  redirect(`/partidos/${match.id}`);
}

export async function rejectApplication(formData: FormData) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  const applicationId = String(formData.get("applicationId") ?? "");
  const [application] = await db
    .select()
    .from(matchApplications)
    .where(eq(matchApplications.id, applicationId))
    .limit(1);

  if (!application) {
    redirect("/partidos");
  }

  const [match] = await db
    .select()
    .from(matches)
    .where(eq(matches.id, application.matchId))
    .limit(1);

  if (!match) {
    redirect("/partidos");
  }

  const operator = await getMatchOperator(match.creatorTeamId, session.user.id);

  if (!operator) {
    redirect(`/partidos/${match.id}`);
  }

  await db
    .update(matchApplications)
    .set({ status: "rejected", resolvedAt: new Date() })
    .where(eq(matchApplications.id, application.id));

  revalidatePath(`/partidos/${match.id}`);
  redirect(`/partidos/${match.id}`);
}

export async function cancelMatch(formData: FormData) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  const matchId = String(formData.get("matchId") ?? "");
  const [match] = await db
    .select()
    .from(matches)
    .where(eq(matches.id, matchId))
    .limit(1);

  if (!match) {
    redirect("/partidos");
  }

  const operator = await getMatchOperator(match.creatorTeamId, session.user.id);

  if (!operator) {
    redirect(`/partidos/${match.id}`);
  }

  await db
    .update(matches)
    .set({ status: "cancelled", updatedAt: new Date() })
    .where(eq(matches.id, match.id));

  revalidatePath(`/partidos/${match.id}`);
  revalidatePath("/partidos");
  redirect(`/partidos/${match.id}`);
}

export async function addGuest(
  _previousState: GuestState,
  formData: FormData,
): Promise<GuestState> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  const matchId = String(formData.get("matchId") ?? "");
  const name = String(formData.get("name") ?? "").trim();

  if (name.length < 2) {
    return { error: "Ingresá el nombre del invitado." };
  }

  const [match] = await db
    .select()
    .from(matches)
    .where(eq(matches.id, matchId))
    .limit(1);

  if (!match) {
    return { error: "El partido no existe." };
  }

  if (match.status === "cancelled") {
    return { error: "El partido está cancelado." };
  }

  const operator = await getMatchOperator(match.creatorTeamId, session.user.id);

  if (!operator) {
    return { error: "Solo el capitán o subcapitán pueden agregar invitados." };
  }

  if (isWithinMatchCutoff(match.scheduledAt, 3)) {
    return { error: "Faltan menos de 3 horas para el partido." };
  }

  const guests = await db
    .select({ id: matchGuests.id })
    .from(matchGuests)
    .where(eq(matchGuests.matchId, match.id));

  if (guests.length >= 3) {
    return { error: "Ya hay 3 invitados para este partido." };
  }

  await db.insert(matchGuests).values({
    matchId: match.id,
    teamId: match.creatorTeamId,
    name,
    createdBy: session.user.id,
  });

  revalidatePath(`/partidos/${match.id}`);

  return { error: "", success: "Invitado agregado." };
}

export async function sendMatchInvite(
  _previousState: MatchInviteState,
  formData: FormData,
): Promise<MatchInviteState> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  const blockStatus = await getTeamBlockStatus(session.user.id);

  if (blockStatus.teamActions) {
    return {
      error: "Tenés una sanción activa que bloquea invitar equipos.",
    };
  }

  const matchId = String(formData.get("matchId") ?? "");
  const invitedTeamId = String(formData.get("invitedTeamId") ?? "");
  const [match] = await db
    .select()
    .from(matches)
    .where(eq(matches.id, matchId))
    .limit(1);

  if (!match || match.status !== "published_open") {
    return { error: "El partido no está buscando rival." };
  }

  const operator = await getMatchOperator(match.creatorTeamId, session.user.id);

  if (!operator) {
    return { error: "No tenés permisos para invitar equipos." };
  }

  if (!invitedTeamId || invitedTeamId === match.creatorTeamId) {
    return { error: "Elegí un equipo válido." };
  }

  const [invitedTeam] = await db
    .select()
    .from(teams)
    .where(eq(teams.id, invitedTeamId))
    .limit(1);

  if (!invitedTeam) {
    return { error: "El equipo invitado no existe." };
  }

  if (invitedTeam.status !== "active" && invitedTeam.status !== "incomplete") {
    return { error: "El equipo invitado no puede jugar en este momento." };
  }

  if (!(await isTeamEnrolledInFormat(invitedTeam.id, match.format))) {
    return {
      error: `El equipo invitado no compite en ${match.format}.`,
    };
  }

  if (
    await hasTeamConflict(
      invitedTeam.id,
      match.scheduledAt,
      match.durationMinutes,
      match.id,
    )
  ) {
    return { error: "Ese equipo ya tiene otro partido en ese horario." };
  }

  const [existing] = await db
    .select()
    .from(matchInvites)
    .where(
      and(
        eq(matchInvites.matchId, match.id),
        eq(matchInvites.invitedTeamId, invitedTeam.id),
      ),
    )
    .limit(1);

  if (existing?.status === "pending") {
    return { error: "Ese equipo ya tiene una invitación pendiente." };
  }

  if (existing) {
    await db
      .update(matchInvites)
      .set({
        status: "pending",
        invitedByUserId: session.user.id,
        resolvedAt: null,
      })
      .where(eq(matchInvites.id, existing.id));
  } else {
    await db.insert(matchInvites).values({
      matchId: match.id,
      invitedTeamId: invitedTeam.id,
      invitedByUserId: session.user.id,
      status: "pending",
    });
  }

  revalidatePath(`/partidos/${match.id}`);
  revalidatePath("/invitaciones");

  return {
    error: "",
    success: `Invitación enviada a ${invitedTeam.name}.`,
  };
}

export async function acceptMatchInvite(formData: FormData) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  const inviteId = String(formData.get("inviteId") ?? "");
  const [invite] = await db
    .select()
    .from(matchInvites)
    .where(eq(matchInvites.id, inviteId))
    .limit(1);

  if (!invite || invite.status !== "pending") {
    redirect("/invitaciones?error=invalid");
  }

  const [match] = await db
    .select()
    .from(matches)
    .where(eq(matches.id, invite.matchId))
    .limit(1);

  if (!match || match.status !== "published_open") {
    redirect("/invitaciones?error=invalid");
  }

  const operator = await getMatchOperator(
    invite.invitedTeamId,
    session.user.id,
  );

  if (!operator) {
    redirect("/invitaciones?error=invalid");
  }

  if (isWithinMatchCutoff(match.scheduledAt, 3)) {
    redirect("/invitaciones?error=cutoff");
  }

  if (
    await hasTeamConflict(
      invite.invitedTeamId,
      match.scheduledAt,
      match.durationMinutes,
      match.id,
    )
  ) {
    redirect("/invitaciones?error=conflict");
  }

  const isOfficial = await areBothTeamsEligibleForFormat(
    match.creatorTeamId,
    invite.invitedTeamId,
    match.format,
  );

  await db.transaction(async (tx) => {
    await tx
      .update(matches)
      .set({
        opponentTeamId: invite.invitedTeamId,
        status: "confirmed",
        isOfficial,
        updatedAt: new Date(),
      })
      .where(eq(matches.id, match.id));

    await tx
      .update(matchInvites)
      .set({ status: "accepted", resolvedAt: new Date() })
      .where(eq(matchInvites.id, invite.id));

    await tx
      .update(matchInvites)
      .set({ status: "rejected", resolvedAt: new Date() })
      .where(
        and(
          eq(matchInvites.matchId, match.id),
          eq(matchInvites.status, "pending"),
          ne(matchInvites.id, invite.id),
        ),
      );

    await tx
      .update(matchApplications)
      .set({ status: "rejected", resolvedAt: new Date() })
      .where(
        and(
          eq(matchApplications.matchId, match.id),
          eq(matchApplications.status, "pending"),
        ),
      );
  });

  revalidatePath(`/partidos/${match.id}`);
  revalidatePath("/invitaciones");
  redirect(`/partidos/${match.id}`);
}

export async function declineMatchInvite(formData: FormData) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  const inviteId = String(formData.get("inviteId") ?? "");
  const [invite] = await db
    .select()
    .from(matchInvites)
    .where(eq(matchInvites.id, inviteId))
    .limit(1);

  if (!invite) {
    redirect("/invitaciones");
  }

  const operator = await getMatchOperator(
    invite.invitedTeamId,
    session.user.id,
  );

  if (!operator) {
    redirect("/invitaciones");
  }

  await db
    .update(matchInvites)
    .set({ status: "declined", resolvedAt: new Date() })
    .where(eq(matchInvites.id, invite.id));

  revalidatePath("/invitaciones");
  redirect("/invitaciones");
}

export async function inviteFreeAgent(
  _previousState: FreeAgentInviteState,
  formData: FormData,
): Promise<FreeAgentInviteState> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  const blockStatus = await getTeamBlockStatus(session.user.id);

  if (blockStatus.teamActions) {
    return {
      error: "Tenés una sanción activa que bloquea invitar jugadores.",
    };
  }

  const matchId = String(formData.get("matchId") ?? "");
  const userId = String(formData.get("userId") ?? "");
  const [match] = await db
    .select()
    .from(matches)
    .where(eq(matches.id, matchId))
    .limit(1);

  if (!match || match.status === "cancelled") {
    return { error: "El partido no está disponible." };
  }

  if (isWithinMatchCutoff(match.scheduledAt, 3)) {
    return { error: "Faltan menos de 3 horas para el partido." };
  }

  const teamId = await getOperatorTeamForMatch(match, session.user.id);

  if (!teamId) {
    return { error: "No tenés permisos para invitar jugadores." };
  }

  const [targetUser] = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!targetUser) {
    return { error: "El jugador no existe." };
  }

  if (!(await isFreeAgent(targetUser.id))) {
    return { error: "Ese jugador ya pertenece a un equipo." };
  }

  if (await isUserSuspended(targetUser.id)) {
    return {
      error: "Ese jugador tiene una suspensión activa y no puede recibir invitaciones.",
    };
  }

  const [existing] = await db
    .select()
    .from(matchPlayerInvites)
    .where(
      and(
        eq(matchPlayerInvites.matchId, match.id),
        eq(matchPlayerInvites.userId, targetUser.id),
      ),
    )
    .limit(1);

  if (existing?.status === "pending") {
    return { error: "Ya hay una invitación pendiente para ese jugador." };
  }

  if (existing) {
    await db
      .update(matchPlayerInvites)
      .set({
        teamId,
        status: "pending",
        invitedByUserId: session.user.id,
        resolvedAt: null,
      })
      .where(eq(matchPlayerInvites.id, existing.id));
  } else {
    await db.insert(matchPlayerInvites).values({
      matchId: match.id,
      teamId,
      userId: targetUser.id,
      invitedByUserId: session.user.id,
      status: "pending",
    });
  }

  revalidatePath(`/partidos/${match.id}`);
  revalidatePath("/invitaciones");

  return {
    error: "",
    success: `Invitación enviada a @${targetUser.username}#${targetUser.hashtag ?? "FUTB"}.`,
  };
}

export async function acceptFreeAgentInvite(formData: FormData) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  const inviteId = String(formData.get("inviteId") ?? "");
  const [invite] = await db
    .select()
    .from(matchPlayerInvites)
    .where(eq(matchPlayerInvites.id, inviteId))
    .limit(1);

  if (
    !invite ||
    invite.status !== "pending" ||
    invite.userId !== session.user.id
  ) {
    redirect("/invitaciones?error=invalid");
  }

  const [match] = await db
    .select()
    .from(matches)
    .where(eq(matches.id, invite.matchId))
    .limit(1);

  if (!match || match.status === "cancelled") {
    redirect("/invitaciones?error=invalid");
  }

  if (isWithinMatchCutoff(match.scheduledAt, 3)) {
    redirect("/invitaciones?error=cutoff");
  }

  if (await isUserSuspended(session.user.id)) {
    redirect("/invitaciones?error=suspended");
  }

  if (!(await isFreeAgent(session.user.id))) {
    redirect("/invitaciones?error=not-free");
  }

  const accepted = await db
    .select({
      invite: matchPlayerInvites,
      match: matches,
    })
    .from(matchPlayerInvites)
    .innerJoin(matches, eq(matchPlayerInvites.matchId, matches.id))
    .where(
      and(
        eq(matchPlayerInvites.userId, session.user.id),
        eq(matchPlayerInvites.status, "accepted"),
      ),
    );

  if (
    accepted.some(
      (item) =>
        item.match.id !== match.id &&
        isSameDay(item.match.scheduledAt, match.scheduledAt),
    )
  ) {
    redirect("/invitaciones?error=same-day");
  }

  await db
    .update(matchPlayerInvites)
    .set({ status: "accepted", resolvedAt: new Date() })
    .where(eq(matchPlayerInvites.id, invite.id));

  revalidatePath("/invitaciones");
  redirect("/invitaciones");
}

export async function declineFreeAgentInvite(formData: FormData) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  const inviteId = String(formData.get("inviteId") ?? "");
  const [invite] = await db
    .select()
    .from(matchPlayerInvites)
    .where(eq(matchPlayerInvites.id, inviteId))
    .limit(1);

  if (!invite || invite.userId !== session.user.id) {
    redirect("/invitaciones");
  }

  await db
    .update(matchPlayerInvites)
    .set({ status: "declined", resolvedAt: new Date() })
    .where(eq(matchPlayerInvites.id, invite.id));

  revalidatePath("/invitaciones");
  redirect("/invitaciones");
}

export async function rescheduleMatch(
  _previousState: RescheduleState,
  formData: FormData,
): Promise<RescheduleState> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  const matchId = String(formData.get("matchId") ?? "");
  const [match] = await db
    .select()
    .from(matches)
    .where(eq(matches.id, matchId))
    .limit(1);

  if (!match || match.status === "cancelled") {
    return { error: "El partido no está disponible." };
  }

  const operatorTeamId = await getOperatorTeamForMatch(
    match,
    session.user.id,
  );

  if (!operatorTeamId) {
    return { error: "No tenés permisos para reprogramar." };
  }

  if (isWithinMatchCutoff(match.scheduledAt, 3)) {
    return { error: "Faltan menos de 3 horas para el partido." };
  }

  const scheduledAt = new Date(
    String(formData.get("scheduledAt") ?? ""),
  );

  if (Number.isNaN(scheduledAt.getTime()) || scheduledAt <= new Date()) {
    return { error: "Elegí una fecha y hora futuras." };
  }

  const venueId = String(formData.get("venueId") ?? "");
  const [venue] = await db
    .select()
    .from(venues)
    .where(and(eq(venues.id, venueId), eq(venues.status, "active")))
    .limit(1);

  if (!venue) {
    return { error: "La cancha elegida no está disponible." };
  }

  if (match.status === "confirmed" && formData.get("opponentAgreed") !== "on") {
    return {
      error: "Para reprogramar un partido confirmado, el rival tiene que aceptar.",
    };
  }

  if (
    await hasVenueConflict(
      venue.id,
      scheduledAt,
      match.durationMinutes,
      match.id,
    )
  ) {
    return { error: "Ya hay otro partido en esa cancha y horario." };
  }

  if (
    await hasTeamConflict(
      match.creatorTeamId,
      scheduledAt,
      match.durationMinutes,
      match.id,
    )
  ) {
    return { error: "El equipo local ya tiene otro partido en ese horario." };
  }

  if (
    match.opponentTeamId &&
    (await hasTeamConflict(
      match.opponentTeamId,
      scheduledAt,
      match.durationMinutes,
      match.id,
    ))
  ) {
    return { error: "El equipo visitante ya tiene otro partido en ese horario." };
  }

  await db
    .update(matches)
    .set({
      scheduledAt,
      venueId: venue.id,
      venueNameSnapshot: venue.name,
      courtLabel: String(formData.get("courtLabel") ?? "").trim() || null,
      updatedAt: new Date(),
    })
    .where(eq(matches.id, match.id));

  revalidatePath(`/partidos/${match.id}`);
  revalidatePath("/partidos");

  return { error: "", success: "Partido reprogramado." };
}

export async function submitResult(
  _previousState: ResultFormState,
  formData: FormData,
): Promise<ResultFormState> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  const blockStatus = await getTeamBlockStatus(session.user.id);

  if (blockStatus.teamActions) {
    return {
      error: "Tenés una sanción activa que bloquea cargar resultados.",
    };
  }

  const matchId = String(formData.get("matchId") ?? "");
  const homeScore = Number(formData.get("homeScore") ?? 0);
  const awayScore = Number(formData.get("awayScore") ?? 0);
  const [match] = await db
    .select()
    .from(matches)
    .where(eq(matches.id, matchId))
    .limit(1);

  if (!match || match.status === "cancelled") {
    return { error: "El partido no está disponible." };
  }

  if (!match.opponentTeamId) {
    return { error: "El partido todavía no tiene rival." };
  }

  const opponentTeamId = match.opponentTeamId;

  if (match.scheduledAt > new Date()) {
    return { error: "El partido todavía no se jugó." };
  }

  const operatorTeamId = await getOperatorTeamForMatch(
    match,
    session.user.id,
  );

  if (!operatorTeamId) {
    return { error: "Solo el capitán o subcapitán pueden cargar el resultado." };
  }

  const validationError = validateResultInput(homeScore, awayScore);

  if (validationError) {
    return { error: validationError };
  }

  const [existing] = await db
    .select()
    .from(matchResults)
    .where(eq(matchResults.matchId, match.id))
    .limit(1);

  if (existing) {
    return { error: "Este partido ya tiene un resultado cargado." };
  }

  const homeGoals = new Map<string, number>();
  const awayGoals = new Map<string, number>();
  const homePlayed = new Set<string>();
  const awayPlayed = new Set<string>();

  for (const [key, rawValue] of formData.entries()) {
    if (typeof rawValue !== "string") {
      continue;
    }

    if (key.startsWith("homePlayed:") || key.startsWith("awayPlayed:")) {
      if (rawValue === "on") {
        const playerId = key.slice(key.indexOf(":") + 1);
        (key.startsWith("homePlayed:") ? homePlayed : awayPlayed).add(
          playerId,
        );
      }
      continue;
    }

    if (!key.startsWith("homeGoal:") && !key.startsWith("awayGoal:")) {
      continue;
    }

    const goals = Number(rawValue);

    if (!Number.isInteger(goals) || goals < 0 || goals > 99) {
      return {
        error:
          "Los goles por jugador deben ser números enteros entre 0 y 99.",
      };
    }

    if (goals > 0) {
      const playerId = key.slice(key.indexOf(":") + 1);
      const target = key.startsWith("homeGoal:") ? homeGoals : awayGoals;

      target.set(playerId, goals);
    }
  }

  const homeOwnGoals = Number(formData.get("homeOwnGoals") ?? 0);
  const awayOwnGoals = Number(formData.get("awayOwnGoals") ?? 0);

  if (
    !Number.isInteger(homeOwnGoals) ||
    !Number.isInteger(awayOwnGoals) ||
    homeOwnGoals < 0 ||
    awayOwnGoals < 0 ||
    homeOwnGoals > 99 ||
    awayOwnGoals > 99
  ) {
    return { error: "Los autogoles deben ser enteros entre 0 y 99." };
  }

  for (const playerId of homeGoals.keys()) {
    homePlayed.add(playerId);
  }

  for (const playerId of awayGoals.keys()) {
    awayPlayed.add(playerId);
  }

  const selectedPlayerIds = [
    ...homePlayed,
    ...awayPlayed,
  ];

  if (selectedPlayerIds.length > 0) {
    const memberships = await db
      .select({
        userId: teamMemberships.userId,
        teamId: teamMemberships.teamId,
      })
      .from(teamMemberships)
      .where(
        and(
          eq(teamMemberships.status, "active"),
          inArray(teamMemberships.userId, selectedPlayerIds),
        ),
      );
    const teamByPlayer = new Map(
      memberships.map((row) => [row.userId, row.teamId]),
    );

    for (const playerId of homePlayed) {
      if (teamByPlayer.get(playerId) !== match.creatorTeamId) {
        return {
          error: "Uno de los jugadores no pertenece al equipo local.",
        };
      }
    }

    for (const playerId of awayPlayed) {
      if (teamByPlayer.get(playerId) !== opponentTeamId) {
        return {
          error: "Uno de los jugadores no pertenece al equipo visitante.",
        };
      }
    }
  }

  const suspendedIds = await getSuspendedUserIds(selectedPlayerIds);

  if (suspendedIds.size > 0) {
    return {
      error: "Uno de los jugadores tiene una suspensión activa.",
    };
  }

  type NewMatchEvent = {
    matchId: string;
    teamId: string;
    playerId: string | null;
    type: "goal" | "own_goal";
  };
  const goalEvents: NewMatchEvent[] = [];

  for (const [playerId, goals] of homeGoals) {
    for (let index = 0; index < goals; index += 1) {
      goalEvents.push({
        matchId: match.id,
        teamId: match.creatorTeamId,
        playerId,
        type: "goal",
      });
    }
  }

  for (const [playerId, goals] of awayGoals) {
    for (let index = 0; index < goals; index += 1) {
      goalEvents.push({
        matchId: match.id,
        teamId: opponentTeamId,
        playerId,
        type: "goal",
      });
    }
  }

  for (let index = 0; index < homeOwnGoals; index += 1) {
    goalEvents.push({
      matchId: match.id,
      teamId: opponentTeamId,
      playerId: null,
      type: "own_goal",
    });
  }

  for (let index = 0; index < awayOwnGoals; index += 1) {
    goalEvents.push({
      matchId: match.id,
      teamId: match.creatorTeamId,
      playerId: null,
      type: "own_goal",
    });
  }

  const attributionError = validateGoalAttribution(
    match.creatorTeamId,
    opponentTeamId,
    homeScore,
    awayScore,
    goalEvents,
  );

  if (attributionError) {
    return { error: attributionError };
  }

  const playedRows = [
    ...Array.from(homePlayed).map((playerId) => ({
      matchId: match.id,
      teamId: match.creatorTeamId,
      userId: playerId,
    })),
    ...Array.from(awayPlayed).map((playerId) => ({
      matchId: match.id,
      teamId: opponentTeamId,
      userId: playerId,
    })),
  ];

  await db.transaction(async (tx) => {
    await tx.insert(matchResults).values({
      matchId: match.id,
      submittedBy: session.user.id,
      submittedByTeamId: operatorTeamId,
      homeScore: Math.round(homeScore),
      awayScore: Math.round(awayScore),
      status: "pending",
    });

    if (playedRows.length > 0) {
      await tx
        .insert(matchPlayers)
        .values(playedRows)
        .onConflictDoNothing();
    }

    if (goalEvents.length > 0) {
      await tx.insert(matchEvents).values(goalEvents);
    }
  });

  revalidatePath(`/partidos/${match.id}`);
  revalidatePath("/tabla");
  revalidatePath("/goleadores");

  await trackEvent({
    name: "result.submitted",
    userId: session.user.id,
    metadata: { matchId: match.id },
  });

  return {
    error: "",
    success: "Resultado enviado. El rival tiene 48 horas para confirmar.",
  };
}

export async function confirmResult(formData: FormData) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  const resultId = String(formData.get("resultId") ?? "");
  const [row] = await db
    .select({
      result: matchResults,
      match: matches,
    })
    .from(matchResults)
    .innerJoin(matches, eq(matchResults.matchId, matches.id))
    .where(eq(matchResults.id, resultId))
    .limit(1);

  if (!row || row.result.status !== "pending") {
    redirect(`/partidos/${row?.match.id ?? ""}`);
  }

  const operatorTeamId = await getOperatorTeamForMatch(
    row.match,
    session.user.id,
  );

  if (
    !operatorTeamId ||
    operatorTeamId === row.result.submittedByTeamId
  ) {
    redirect(`/partidos/${row.match.id}?error=result-permission`);
  }

  await confirmResultById(row.result.id);

  revalidatePath(`/partidos/${row.match.id}`);
  revalidatePath("/tabla");
  redirect(`/partidos/${row.match.id}`);
}

export async function disputeResult(
  _previousState: DisputeState,
  formData: FormData,
): Promise<DisputeState> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  const resultId = String(formData.get("resultId") ?? "");
  const reason = String(formData.get("reason") ?? "").trim();
  const [row] = await db
    .select({
      result: matchResults,
      match: matches,
    })
    .from(matchResults)
    .innerJoin(matches, eq(matchResults.matchId, matches.id))
    .where(eq(matchResults.id, resultId))
    .limit(1);

  if (!row || row.result.status !== "pending") {
    return { error: "El resultado ya no se puede disputar." };
  }

  const operatorTeamId = await getOperatorTeamForMatch(
    row.match,
    session.user.id,
  );

  if (
    !operatorTeamId ||
    operatorTeamId === row.result.submittedByTeamId
  ) {
    return { error: "No tenés permisos para disputar este resultado." };
  }

  if (reason.length < 5) {
    return { error: "Contá brevemente por qué disputás el resultado." };
  }

  let evidenceUrl: string | undefined;
  const evidence = formData.get("evidence");

  if (evidence instanceof File && evidence.size > 0) {
    try {
      evidenceUrl = await uploadDisputeEvidence(evidence);
    } catch (error) {
      if (
        error instanceof Error &&
        error.message === "CLOUDINARY_NOT_CONFIGURED"
      ) {
        return {
          error:
            "La carga de evidencia no está configurada en este entorno.",
        };
      }

      if (error instanceof Error && error.message === "FILE_TOO_LARGE") {
        return { error: "La evidencia no puede superar los 4 MB." };
      }

      if (error instanceof Error && error.message === "INVALID_FILE_TYPE") {
        return { error: "La evidencia debe ser una imagen." };
      }

      return { error: "No pudimos subir la evidencia. Intentá de nuevo." };
    }
  }

  await db
    .update(matchResults)
    .set({
      status: "disputed",
      disputeReason: reason,
      disputeEvidenceUrl: evidenceUrl,
      updatedAt: new Date(),
    })
    .where(eq(matchResults.id, row.result.id));

  revalidatePath(`/partidos/${row.match.id}`);
  revalidatePath("/tabla");
  revalidatePath("/admin/disputas");

  return { error: "", success: "Resultado disputado. Soporte lo va a revisar." };
}
