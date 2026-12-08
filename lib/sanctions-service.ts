import { and, desc, eq, inArray, or } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db } from "@/db";
import {
  appeals,
  pointEntries,
  sanctions,
  seasons,
  teamMemberships,
  teams,
  users,
} from "@/db/schema";
import {
  isSanctionActive,
  sanctionBlocks,
} from "@/lib/sanctions";

export async function getActiveSanctionsForUser(userId: string) {
  const rows = await db
    .select()
    .from(sanctions)
    .where(
      and(
        eq(sanctions.targetUserId, userId),
        eq(sanctions.status, "active"),
      ),
    );

  return rows.filter((row) =>
    isSanctionActive(row.status, row.startsAt, row.endsAt),
  );
}

export async function getActiveSanctionsForTeams(teamIds: string[]) {
  if (teamIds.length === 0) {
    return [];
  }

  const rows = await db
    .select()
    .from(sanctions)
    .where(
      and(
        inArray(sanctions.targetTeamId, teamIds),
        eq(sanctions.status, "active"),
      ),
    );

  return rows.filter((row) =>
    isSanctionActive(row.status, row.startsAt, row.endsAt),
  );
}

export async function getUserBlockStatus(userId: string, teamIds: string[]) {
  const [userSanctions, teamSanctions] = await Promise.all([
    getActiveSanctionsForUser(userId),
    getActiveSanctionsForTeams(teamIds),
  ]);
  const all = [...userSanctions, ...teamSanctions];

  return {
    play: all.some((sanction) => sanctionBlocks(sanction.type, "play")),
    teamActions: all.some((sanction) =>
      sanctionBlocks(sanction.type, "team_actions"),
    ),
  };
}

export async function isUserSuspended(userId: string) {
  const rows = await getActiveSanctionsForUser(userId);

  return rows.some((sanction) => sanctionBlocks(sanction.type, "play"));
}

export async function getSuspendedUserIds(userIds: string[]) {  if (userIds.length === 0) {
    return new Set<string>();
  }

  const rows = await db
    .select()
    .from(sanctions)
    .where(
      and(
        inArray(sanctions.targetUserId, userIds),
        eq(sanctions.status, "active"),
      ),
    );

  return new Set(
    rows
      .filter(
        (row) =>
          isSanctionActive(row.status, row.startsAt, row.endsAt) &&
          sanctionBlocks(row.type, "play"),
      )
      .map((row) => row.targetUserId)
      .filter((id): id is string => Boolean(id)),
  );
}

export async function createSanction(input: {
  reportId: string | null;
  targetUserId: string | null;
  targetTeamId: string | null;
  type: string;
  reason: string;
  endsAt: Date | null;
  pointsDeducted: number;
  format: string;
  createdBy: string;
}) {
  let seasonId: string | null = null;

  if (input.type === "points_deduction" && input.targetTeamId) {
    const [season] = await db
      .select()
      .from(seasons)
      .where(eq(seasons.status, "active"))
      .limit(1);
    seasonId = season?.id ?? null;
  }

  const [sanction] = await db
    .insert(sanctions)
    .values({
      reportId: input.reportId,
      targetUserId: input.targetUserId,
      targetTeamId: input.targetTeamId,
      type: input.type,
      reason: input.reason,
      endsAt: input.endsAt,
      pointsDeducted: input.pointsDeducted,
      format: input.format || null,
      seasonId,
      createdBy: input.createdBy,
    })
    .returning({ id: sanctions.id });

  if (
    input.type === "points_deduction" &&
    input.targetTeamId &&
    seasonId &&
    input.pointsDeducted > 0
  ) {
    const [entry] = await db
      .insert(pointEntries)
      .values({
        seasonId,
        matchId: null,
        teamId: input.targetTeamId,
        format: input.format,
        type: "sanction",
        points: -input.pointsDeducted,
        goalsFor: 0,
        goalsAgainst: 0,
        status: "active",
        reason: input.reason,
      })
      .returning({ id: pointEntries.id });

    await db
      .update(sanctions)
      .set({ pointEntryId: entry.id })
      .where(eq(sanctions.id, sanction.id));
  }

  return sanction.id;
}

export async function revokeSanction(sanctionId: string) {
  const [sanction] = await db
    .select()
    .from(sanctions)
    .where(eq(sanctions.id, sanctionId))
    .limit(1);

  if (!sanction || sanction.status !== "active") {
    return false;
  }

  await db
    .update(sanctions)
    .set({ status: "revoked", updatedAt: new Date() })
    .where(eq(sanctions.id, sanctionId));

  if (sanction.pointEntryId) {
    await db
      .update(pointEntries)
      .set({ status: "reversed" })
      .where(eq(pointEntries.id, sanction.pointEntryId));
  }

  return true;
}

export async function getSanctionsForAdmin() {
  const targetUsers = alias(users, "sanction_target_users");
  const creators = alias(users, "sanction_creators");
  return db
    .select({
      sanction: sanctions,
      targetUser: targetUsers,
      targetTeam: teams,
      creator: creators,
    })
    .from(sanctions)
    .leftJoin(targetUsers, eq(sanctions.targetUserId, targetUsers.id))
    .leftJoin(teams, eq(sanctions.targetTeamId, teams.id))
    .leftJoin(creators, eq(sanctions.createdBy, creators.id))
    .orderBy(desc(sanctions.createdAt));
}

export async function getSanctionsForTarget(
  userId: string,
  teamIds: string[],
) {
  const conditions = [eq(sanctions.targetUserId, userId)];

  if (teamIds.length > 0) {
    conditions.push(inArray(sanctions.targetTeamId, teamIds));
  }

  const rows = await db
    .select()
    .from(sanctions)
    .where(or(...conditions))
    .orderBy(desc(sanctions.createdAt));

  if (rows.length === 0) {
    return [];
  }

  const appealRows = await db
    .select()
    .from(appeals)
    .where(
      inArray(
        appeals.sanctionId,
        rows.map((row) => row.id),
      ),
    )
    .orderBy(desc(appeals.createdAt));

  return rows.map((sanction) => ({
    sanction,
    appeal: appealRows.find((appeal) => appeal.sanctionId === sanction.id) ?? null,
  }));
}

export async function canAppealSanction(
  sanctionId: string,
  userId: string,
) {
  const [sanction] = await db
    .select()
    .from(sanctions)
    .where(eq(sanctions.id, sanctionId))
    .limit(1);

  if (
    !sanction ||
    !isSanctionActive(sanction.status, sanction.startsAt, sanction.endsAt)
  ) {
    return null;
  }

  if (sanction.targetUserId === userId) {
    return sanction;
  }

  if (sanction.targetTeamId) {
    const [membership] = await db
      .select({ id: teamMemberships.id })
      .from(teamMemberships)
      .where(
        and(
          eq(teamMemberships.teamId, sanction.targetTeamId),
          eq(teamMemberships.userId, userId),
          eq(teamMemberships.status, "active"),
          inArray(teamMemberships.role, ["captain", "subcaptain"]),
        ),
      )
      .limit(1);

    if (membership) {
      return sanction;
    }
  }

  return null;
}

export async function createAppeal(input: {
  sanctionId: string;
  userId: string;
  reason: string;
}) {
  const [appeal] = await db
    .insert(appeals)
    .values({
      sanctionId: input.sanctionId,
      appellantUserId: input.userId,
      reason: input.reason,
    })
    .returning({ id: appeals.id });

  return appeal.id;
}

export async function getAdminAppeals() {
  const appellants = alias(users, "appeal_appellants");
  return db
    .select({
      appeal: appeals,
      sanction: sanctions,
      appellant: appellants,
    })
    .from(appeals)
    .innerJoin(sanctions, eq(appeals.sanctionId, sanctions.id))
    .innerJoin(appellants, eq(appeals.appellantUserId, appellants.id))
    .orderBy(desc(appeals.createdAt));
}

export async function resolveAppeal(input: {
  appealId: string;
  status: "accepted" | "rejected";
  note: string;
  adminId: string;
}) {
  const [row] = await db
    .select({
      appeal: appeals,
      sanction: sanctions,
    })
    .from(appeals)
    .innerJoin(sanctions, eq(appeals.sanctionId, sanctions.id))
    .where(eq(appeals.id, input.appealId))
    .limit(1);

  if (!row || row.appeal.status !== "pending") {
    return null;
  }

  await db.transaction(async (tx) => {
    await tx
      .update(appeals)
      .set({
        status: input.status,
        resolutionNote: input.note,
        resolvedBy: input.adminId,
        resolvedAt: new Date(),
      })
      .where(eq(appeals.id, input.appealId));

    if (input.status === "accepted") {
      await tx
        .update(sanctions)
        .set({ status: "revoked", updatedAt: new Date() })
        .where(eq(sanctions.id, row.sanction.id));

      if (row.sanction.pointEntryId) {
        await tx
          .update(pointEntries)
          .set({ status: "reversed" })
          .where(eq(pointEntries.id, row.sanction.pointEntryId));
      }
    }
  });

  return {
    sanctionId: row.sanction.id,
    appellantUserId: row.appeal.appellantUserId,
  };
}
