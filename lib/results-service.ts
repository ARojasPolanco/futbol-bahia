import { and, eq, lt } from "drizzle-orm";
import { db } from "@/db";
import {
  matchResults,
  matches,
  pointEntries,
  seasons,
  teams,
} from "@/db/schema";
import {
  AUTO_CONFIRM_HOURS,
  buildStandings,
  getResultPoints,
} from "@/lib/result";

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
