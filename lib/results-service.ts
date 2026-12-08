import { and, asc, desc, eq, lt } from "drizzle-orm";
import { db } from "@/db";
import {
  matchEvents,
  matchResults,
  matches,
  pointEntries,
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

  await db.transaction(async (tx) => {
    await tx
      .update(matchResults)
      .set({
        status: "confirmed",
        confirmedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(matchResults.id, result.id));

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
