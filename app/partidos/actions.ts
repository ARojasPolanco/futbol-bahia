"use server";

import { and, eq, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/db";
import {
  matchApplications,
  matchGuests,
  matches,
  teamMemberships,
  teams,
  venues,
} from "@/db/schema";
import { isWithinMatchCutoff, validateMatchInput } from "@/lib/match";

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

  const [venue] = await db
    .select()
    .from(venues)
    .where(and(eq(venues.id, input.venueId), eq(venues.status, "active")))
    .limit(1);

  if (!venue) {
    return { error: "La cancha elegida no está disponible." };
  }

  const scheduledAt = new Date(input.scheduledAt);

  const [match] = await db
    .insert(matches)
    .values({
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

  const matchId = String(formData.get("matchId") ?? "");
  const membership = await getActiveMembership(session.user.id);

  if (!membership) {
    return { error: "Primero tenés que pertenecer a un equipo." };
  }

  const operator = await getMatchOperator(membership.teamId, session.user.id);

  if (!operator) {
    return { error: "Solo el capitán o subcapitán pueden postular al equipo." };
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

  if (isWithinMatchCutoff(match.scheduledAt, 3)) {
    return { error: "El partido está a menos de 3 horas. Ya no se puede postular." };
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

  await db.transaction(async (tx) => {
    await tx
      .update(matches)
      .set({
        opponentTeamId: application.applicantTeamId,
        status: "confirmed",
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
