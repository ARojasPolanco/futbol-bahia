import { and, asc, desc, eq, lt, or } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db } from "@/db";
import {
  matchEvents,
  matchPlayers,
  matchResults,
  matches,
  pointEntries,
  resultVersions,
  seasonAwards,
  seasons,
  teams,
  users,
} from "@/db/schema";
import {
  AUTO_CONFIRM_HOURS,
  buildAwards,
  buildStandings,
  findTeamPosition,
  getResultPoints,
  type DisputeResolution,
} from "@/lib/result";
import { TEAM_FORMATS } from "@/lib/team";
import { buildScorers } from "@/lib/scorers";
import { trackEvent } from "@/lib/analytics";

export async function getActiveSeason() {
  const [season] = await db
    .select()
    .from(seasons)
    .where(eq(seasons.status, "active"))
    .limit(1);

  return season ?? null;
}

export async function getMatchResult(matchId: string) {
  const [result] = await db
    .select()
    .from(matchResults)
    .where(eq(matchResults.matchId, matchId))
    .limit(1);

  return result ?? null;
}

async function getNextResultVersion(matchId: string) {
  const [last] = await db
    .select({ version: resultVersions.version })
    .from(resultVersions)
    .where(eq(resultVersions.matchId, matchId))
    .orderBy(desc(resultVersions.version))
    .limit(1);

  return (last?.version ?? 0) + 1;
}

export async function getResultVersions(matchId: string) {
  return db
    .select()
    .from(resultVersions)
    .where(eq(resultVersions.matchId, matchId))
    .orderBy(asc(resultVersions.version));
}

export async function confirmResultById(resultId: string) {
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
    return false;
  }

  const { result, match } = row;
  const points = getResultPoints(result.homeScore, result.awayScore);
  const version = await getNextResultVersion(match.id);

  await db.transaction(async (tx) => {
    await tx
      .update(matchResults)
      .set({
        status: "confirmed",
        confirmedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(matchResults.id, result.id));

    await tx.insert(resultVersions).values({
      matchId: match.id,
      version,
      homeScore: result.homeScore,
      awayScore: result.awayScore,
      status: "confirmed",
      reason: null,
      changedBy: null,
    });

    await tx
      .update(matches)
      .set({ status: "validated", updatedAt: new Date() })
      .where(eq(matches.id, match.id));

    if (
      match.isOfficial &&
      match.seasonId &&
      match.opponentTeamId
    ) {
      await tx
        .insert(pointEntries)
        .values([
          {
            seasonId: match.seasonId,
            matchId: match.id,
            teamId: match.creatorTeamId,
            format: match.format,
            type: "match",
            points: points.home,
            goalsFor: result.homeScore,
            goalsAgainst: result.awayScore,
            status: "active",
          },
          {
            seasonId: match.seasonId,
            matchId: match.id,
            teamId: match.opponentTeamId,
            format: match.format,
            type: "match",
            points: points.away,
            goalsFor: result.awayScore,
            goalsAgainst: result.homeScore,
            status: "active",
          },
        ])
        .onConflictDoNothing();
    }
  });

  await trackEvent({
    name: "result.confirmed",
    metadata: { matchId: match.id },
  });

  return true;
}

export async function autoConfirmPendingResults() {
  const cutoff = new Date(
    Date.now() - AUTO_CONFIRM_HOURS * 60 * 60 * 1000,
  );
  const pending = await db
    .select({ id: matchResults.id })
    .from(matchResults)
    .where(
      and(
        eq(matchResults.status, "pending"),
        lt(matchResults.submittedAt, cutoff),
      ),
    );

  let confirmed = 0;

  for (const result of pending) {
    if (await confirmResultById(result.id)) {
      confirmed += 1;
    }
  }

  return confirmed;
}

export async function getStandings(seasonId: string, format: string) {
  const entries = await db
    .select({
      teamId: pointEntries.teamId,
      teamName: teams.name,
      teamSlug: teams.slug,
      points: pointEntries.points,
      goalsFor: pointEntries.goalsFor,
      goalsAgainst: pointEntries.goalsAgainst,
      type: pointEntries.type,
      status: pointEntries.status,
    })
    .from(pointEntries)
    .innerJoin(teams, eq(pointEntries.teamId, teams.id))
    .where(
      and(
        eq(pointEntries.seasonId, seasonId),
        eq(pointEntries.format, format),
      ),
    );

  return buildStandings(entries);
}

export async function closeSeasonWithAwards(seasonId: string) {
  const formats = Object.keys(TEAM_FORMATS);
  const standingsByFormat = await Promise.all(
    formats.map((format) => getStandings(seasonId, format)),
  );
  const rows = formats.flatMap((format, index) =>
    buildAwards(standingsByFormat[index]).map((award) => ({
      seasonId,
      format,
      ...award,
    })),
  );

  await db.transaction(async (tx) => {
    await tx.delete(seasonAwards).where(eq(seasonAwards.seasonId, seasonId));

    if (rows.length > 0) {
      await tx.insert(seasonAwards).values(rows);
    }

    await tx
      .update(seasons)
      .set({ status: "closed" })
      .where(eq(seasons.id, seasonId));
  });

  return rows.length;
}

export async function getSeasonPodiums() {
  const rows = await db
    .select({
      award: seasonAwards,
      seasonName: seasons.name,
      startsAt: seasons.startsAt,
      endsAt: seasons.endsAt,
    })
    .from(seasonAwards)
    .innerJoin(seasons, eq(seasonAwards.seasonId, seasons.id))
    .orderBy(
      desc(seasons.endsAt),
      asc(seasonAwards.format),
      asc(seasonAwards.position),
    );
  const formatOrder = Object.keys(TEAM_FORMATS);
  const bySeason = new Map<
    string,
    {
      seasonId: string;
      seasonName: string;
      startsAt: Date;
      endsAt: Date;
      formats: Map<string, typeof rows>;
    }
  >();

  for (const row of rows) {
    const seasonId = row.award.seasonId;
    const entry =
      bySeason.get(seasonId) ??
      {
        seasonId,
        seasonName: row.seasonName,
        startsAt: row.startsAt,
        endsAt: row.endsAt,
        formats: new Map<string, typeof rows>(),
      };
    const formatRows = entry.formats.get(row.award.format) ?? [];

    formatRows.push(row);
    entry.formats.set(row.award.format, formatRows);
    bySeason.set(seasonId, entry);
  }

  return Array.from(bySeason.values()).map((entry) => ({
    seasonId: entry.seasonId,
    seasonName: entry.seasonName,
    startsAt: entry.startsAt,
    endsAt: entry.endsAt,
    formats: Array.from(entry.formats.entries())
      .sort(
        ([a], [b]) => formatOrder.indexOf(a) - formatOrder.indexOf(b),
      )
      .map(([format, formatRows]) => ({
        format,
        awards: formatRows.map(({ award }) => ({
          position: award.position as 1 | 2 | 3,
          teamId: award.teamId,
          teamName: award.teamName,
          teamSlug: award.teamSlug,
          played: award.played,
          points: award.points,
          goalDifference: award.goalDifference,
        })),
      })),
  }));
}

export async function getTeamFormatPositions(teamId: string) {
  const season = await getActiveSeason();

  if (!season) {
    return [];
  }

  const formats = Object.keys(TEAM_FORMATS);
  const standingsByFormat = await Promise.all(
    formats.map((format) => getStandings(season.id, format)),
  );

  return formats.flatMap((format, index) => {
    const found = findTeamPosition(standingsByFormat[index], teamId);

    return found ? [{ format, ...found }] : [];
  });
}

export async function getTeamAwards(teamId: string) {
  const rows = await db
    .select({
      award: seasonAwards,
      seasonName: seasons.name,
      endsAt: seasons.endsAt,
    })
    .from(seasonAwards)
    .innerJoin(seasons, eq(seasonAwards.seasonId, seasons.id))
    .where(eq(seasonAwards.teamId, teamId))
    .orderBy(desc(seasons.endsAt), asc(seasonAwards.format));

  return rows.map((row) => ({
    seasonId: row.award.seasonId,
    seasonName: row.seasonName,
    endsAt: row.endsAt,
    format: row.award.format,
    position: row.award.position as 1 | 2 | 3,
    points: row.award.points,
    played: row.award.played,
  }));
}

export async function getTopScorers(seasonId: string, format: string) {
  const rows = await db
    .select({
      playerId: matchEvents.playerId,
      playerName: users.name,
      username: users.username,
      teamId: matchEvents.teamId,
      teamName: teams.name,
      teamSlug: teams.slug,
      type: matchEvents.type,
    })
    .from(matchEvents)
    .innerJoin(matches, eq(matchEvents.matchId, matches.id))
    .innerJoin(users, eq(matchEvents.playerId, users.id))
    .innerJoin(teams, eq(matchEvents.teamId, teams.id))
    .where(
      and(
        eq(matches.seasonId, seasonId),
        eq(matches.format, format),
        eq(matches.isOfficial, true),
        eq(matches.status, "validated"),
        eq(matchEvents.type, "goal"),
      ),
    );

  return buildScorers(rows);
}

export async function resolveDisputedResult(input: {
  resultId: string;
  resolution: DisputeResolution;
  homeScore: number;
  awayScore: number;
  note: string | null;
  adminId: string;
}) {
  const [row] = await db
    .select({
      result: matchResults,
      match: matches,
    })
    .from(matchResults)
    .innerJoin(matches, eq(matchResults.matchId, matches.id))
    .where(eq(matchResults.id, input.resultId))
    .limit(1);

  if (!row || row.result.status !== "disputed") {
    return false;
  }

  const { result, match } = row;
  const isAnnulled = input.resolution === "annulled";
  const homeScore = isAnnulled ? result.homeScore : input.homeScore;
  const awayScore = isAnnulled ? result.awayScore : input.awayScore;
  const now = new Date();
  const version = await getNextResultVersion(match.id);

  await db.transaction(async (tx) => {
    await tx
      .update(matchResults)
      .set({
        homeScore,
        awayScore,
        status: isAnnulled ? "annulled" : "confirmed",
        confirmedAt: isAnnulled ? null : now,
        resolution: input.resolution,
        resolutionNote: input.note,
        resolvedBy: input.adminId,
        resolvedAt: now,
        updatedAt: now,
      })
      .where(eq(matchResults.id, result.id));

    await tx.insert(resultVersions).values({
      matchId: match.id,
      version,
      homeScore,
      awayScore,
      status:
        input.resolution === "upheld"
          ? "confirmed"
          : input.resolution === "corrected"
            ? "corrected"
            : "annulled",
      reason: input.note,
      changedBy: input.adminId,
    });

    await tx.delete(pointEntries).where(eq(pointEntries.matchId, match.id));

    if (isAnnulled) {
      await tx
        .update(matches)
        .set({ status: "cancelled", updatedAt: now })
        .where(eq(matches.id, match.id));
      return;
    }

    await tx
      .update(matches)
      .set({ status: "validated", updatedAt: now })
      .where(eq(matches.id, match.id));

    if (input.resolution === "corrected") {
      await tx.delete(matchEvents).where(eq(matchEvents.matchId, match.id));
    }

    if (match.isOfficial && match.seasonId && match.opponentTeamId) {
      const points = getResultPoints(homeScore, awayScore);

      await tx.insert(pointEntries).values([
        {
          seasonId: match.seasonId,
          matchId: match.id,
          teamId: match.creatorTeamId,
          format: match.format,
          type: "match",
          points: points.home,
          goalsFor: homeScore,
          goalsAgainst: awayScore,
          status: "active",
        },
        {
          seasonId: match.seasonId,
          matchId: match.id,
          teamId: match.opponentTeamId,
          format: match.format,
          type: "match",
          points: points.away,
          goalsFor: awayScore,
          goalsAgainst: homeScore,
          status: "active",
        },
      ]);
    }
  });

  return true;
}

export async function correctValidatedResult(input: {
  resultId: string;
  homeScore: number;
  awayScore: number;
  reason: string;
  adminId: string;
}) {
  const [row] = await db
    .select({
      result: matchResults,
      match: matches,
    })
    .from(matchResults)
    .innerJoin(matches, eq(matchResults.matchId, matches.id))
    .where(eq(matchResults.id, input.resultId))
    .limit(1);

  if (
    !row ||
    row.result.status !== "confirmed" ||
    row.match.status !== "validated"
  ) {
    return false;
  }

  const { match } = row;
  const version = await getNextResultVersion(match.id);
  const now = new Date();

  await db.transaction(async (tx) => {
    await tx.insert(resultVersions).values({
      matchId: match.id,
      version,
      homeScore: input.homeScore,
      awayScore: input.awayScore,
      status: "corrected",
      reason: input.reason,
      changedBy: input.adminId,
    });

    await tx
      .update(matchResults)
      .set({
        homeScore: input.homeScore,
        awayScore: input.awayScore,
        updatedAt: now,
      })
      .where(eq(matchResults.id, row.result.id));

    await tx.delete(pointEntries).where(eq(pointEntries.matchId, match.id));
    await tx.delete(matchEvents).where(eq(matchEvents.matchId, match.id));

    if (match.isOfficial && match.seasonId && match.opponentTeamId) {
      const points = getResultPoints(input.homeScore, input.awayScore);

      await tx.insert(pointEntries).values([
        {
          seasonId: match.seasonId,
          matchId: match.id,
          teamId: match.creatorTeamId,
          format: match.format,
          type: "match",
          points: points.home,
          goalsFor: input.homeScore,
          goalsAgainst: input.awayScore,
          status: "active",
        },
        {
          seasonId: match.seasonId,
          matchId: match.id,
          teamId: match.opponentTeamId,
          format: match.format,
          type: "match",
          points: points.away,
          goalsFor: input.awayScore,
          goalsAgainst: input.homeScore,
          status: "active",
        },
      ]);
    }

    await tx
      .update(matches)
      .set({ updatedAt: now })
      .where(eq(matches.id, match.id));
  });

  return true;
}

export async function getPlayerSeasonStats(userId: string) {
  const season = await getActiveSeason();

  if (!season) {
    return null;
  }

  const playedRows = await db
    .select({
      matchId: matchPlayers.matchId,
      teamId: matchPlayers.teamId,
      creatorTeamId: matches.creatorTeamId,
      homeScore: matchResults.homeScore,
      awayScore: matchResults.awayScore,
    })
    .from(matchPlayers)
    .innerJoin(matches, eq(matchPlayers.matchId, matches.id))
    .innerJoin(matchResults, eq(matchResults.matchId, matches.id))
    .where(
      and(
        eq(matchPlayers.userId, userId),
        eq(matches.seasonId, season.id),
        eq(matches.status, "validated"),
        eq(matches.isOfficial, true),
      ),
    );
  const goalRows = await db
    .select({ matchId: matchEvents.matchId })
    .from(matchEvents)
    .innerJoin(matches, eq(matchEvents.matchId, matches.id))
    .where(
      and(
        eq(matchEvents.playerId, userId),
        eq(matchEvents.type, "goal"),
        eq(matches.seasonId, season.id),
        eq(matches.status, "validated"),
        eq(matches.isOfficial, true),
      ),
    );
  const goalsByMatch = new Map<string, number>();

  for (const row of goalRows) {
    goalsByMatch.set(row.matchId, (goalsByMatch.get(row.matchId) ?? 0) + 1);
  }

  let won = 0;
  let drawn = 0;
  let lost = 0;

  for (const row of playedRows) {
    const isCreator = row.teamId === row.creatorTeamId;
    const teamScore = isCreator ? row.homeScore : row.awayScore;
    const opponentScore = isCreator ? row.awayScore : row.homeScore;

    if (teamScore > opponentScore) {
      won += 1;
    } else if (teamScore === opponentScore) {
      drawn += 1;
    } else {
      lost += 1;
    }
  }

  const creatorTeams = alias(teams, "stats_creator_teams");
  const opponentTeams = alias(teams, "stats_opponent_teams");
  const historyRows = await db
    .select({
      matchId: matchPlayers.matchId,
      teamId: matchPlayers.teamId,
      scheduledAt: matches.scheduledAt,
      format: matches.format,
      creatorTeamId: matches.creatorTeamId,
      creatorName: creatorTeams.name,
      creatorSlug: creatorTeams.slug,
      opponentName: opponentTeams.name,
      opponentSlug: opponentTeams.slug,
      homeScore: matchResults.homeScore,
      awayScore: matchResults.awayScore,
    })
    .from(matchPlayers)
    .innerJoin(matches, eq(matchPlayers.matchId, matches.id))
    .innerJoin(creatorTeams, eq(matches.creatorTeamId, creatorTeams.id))
    .leftJoin(opponentTeams, eq(matches.opponentTeamId, opponentTeams.id))
    .innerJoin(matchResults, eq(matchResults.matchId, matches.id))
    .where(
      and(
        eq(matchPlayers.userId, userId),
        eq(matches.seasonId, season.id),
        eq(matches.status, "validated"),
        eq(matches.isOfficial, true),
      ),
    )
    .orderBy(desc(matches.scheduledAt))
    .limit(6);

  const played = playedRows.length;
  const goals = goalRows.length;

  return {
    seasonId: season.id,
    seasonName: season.name,
    played,
    goals,
    won,
    drawn,
    lost,
    average: played > 0 ? Math.round((goals / played) * 100) / 100 : 0,
    history: historyRows.map((row) => {
      const isCreator = row.teamId === row.creatorTeamId;

      return {
        matchId: row.matchId,
        scheduledAt: row.scheduledAt,
        format: row.format,
        opponentName: isCreator
          ? row.opponentName ?? "Rival"
          : row.creatorName,
        opponentSlug: isCreator ? row.opponentSlug : row.creatorSlug,
        teamScore: isCreator ? row.homeScore : row.awayScore,
        opponentScore: isCreator ? row.awayScore : row.homeScore,
        goals: goalsByMatch.get(row.matchId) ?? 0,
      };
    }),
  };
}

export async function getTeamSeasonStats(teamId: string) {
  const season = await getActiveSeason();

  if (!season) {
    return null;
  }

  const creatorTeams = alias(teams, "team_stats_creator");
  const opponentTeams = alias(teams, "team_stats_opponent");
  const rows = await db
    .select({
      matchId: matches.id,
      scheduledAt: matches.scheduledAt,
      format: matches.format,
      creatorTeamId: matches.creatorTeamId,
      creatorName: creatorTeams.name,
      creatorSlug: creatorTeams.slug,
      opponentName: opponentTeams.name,
      opponentSlug: opponentTeams.slug,
      homeScore: matchResults.homeScore,
      awayScore: matchResults.awayScore,
    })
    .from(matches)
    .innerJoin(creatorTeams, eq(matches.creatorTeamId, creatorTeams.id))
    .leftJoin(opponentTeams, eq(matches.opponentTeamId, opponentTeams.id))
    .innerJoin(matchResults, eq(matchResults.matchId, matches.id))
    .where(
      and(
        eq(matches.seasonId, season.id),
        eq(matches.isOfficial, true),
        eq(matches.status, "validated"),
        or(
          eq(matches.creatorTeamId, teamId),
          eq(matches.opponentTeamId, teamId),
        ),
      ),
    )
    .orderBy(asc(matches.scheduledAt));

  let won = 0;
  let drawn = 0;
  let lost = 0;
  let goalsFor = 0;
  let goalsAgainst = 0;
  let points = 0;

  const history = rows.map((row) => {
    const isCreator = row.creatorTeamId === teamId;
    const teamScore = isCreator ? row.homeScore : row.awayScore;
    const opponentScore = isCreator ? row.awayScore : row.homeScore;
    const result =
      teamScore > opponentScore
        ? "win"
        : teamScore < opponentScore
          ? "loss"
          : "draw";
    const gained = result === "win" ? 3 : result === "draw" ? 1 : 0;

    if (result === "win") {
      won += 1;
    } else if (result === "draw") {
      drawn += 1;
    } else {
      lost += 1;
    }

    goalsFor += teamScore;
    goalsAgainst += opponentScore;
    points += gained;

    return {
      matchId: row.matchId,
      scheduledAt: row.scheduledAt,
      format: row.format,
      opponentName: isCreator ? row.opponentName ?? "Rival" : row.creatorName,
      opponentSlug: isCreator ? row.opponentSlug : row.creatorSlug,
      teamScore,
      opponentScore,
      result,
      points: gained,
    };
  });

  return {
    seasonId: season.id,
    seasonName: season.name,
    played: history.length,
    won,
    drawn,
    lost,
    goalsFor,
    goalsAgainst,
    goalDifference: goalsFor - goalsAgainst,
    points,
    history,
  };
}
