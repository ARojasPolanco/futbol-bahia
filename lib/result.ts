export const RESULT_STATUS_LABELS: Record<string, string> = {
  pending: "Pendiente de confirmación",
  confirmed: "Confirmado",
  disputed: "En disputa",
};

export const AUTO_CONFIRM_HOURS = 48;

export function validateResultInput(
  homeScore: number,
  awayScore: number,
): string | null {
  if (
    !Number.isInteger(homeScore) ||
    !Number.isInteger(awayScore) ||
    homeScore < 0 ||
    awayScore < 0
  ) {
    return "Los goles deben ser números enteros mayores o iguales a cero.";
  }

  if (homeScore > 99 || awayScore > 99) {
    return "El marcador no puede superar los 99 goles.";
  }

  return null;
}

export function getResultPoints(homeScore: number, awayScore: number) {
  if (homeScore > awayScore) {
    return { home: 3, away: 0 };
  }

  if (homeScore < awayScore) {
    return { home: 0, away: 3 };
  }

  return { home: 1, away: 1 };
}

export function isAutoConfirmable(
  submittedAt: Date,
  status: string,
): boolean {
  if (status !== "pending") {
    return false;
  }

  return (
    Date.now() - submittedAt.getTime() >=
    AUTO_CONFIRM_HOURS * 60 * 60 * 1000
  );
}

type PointEntryLike = {
  teamId: string;
  teamName: string;
  teamSlug: string;
  points: number;
  goalsFor: number;
  goalsAgainst: number;
  type: string;
  status: string;
};

export type StandingRow = {
  teamId: string;
  teamName: string;
  teamSlug: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
};

export function buildStandings(entries: PointEntryLike[]): StandingRow[] {
  const map = new Map<string, StandingRow>();

  for (const entry of entries) {
    if (entry.status !== "active") {
      continue;
    }

    const row =
      map.get(entry.teamId) ??
      {
        teamId: entry.teamId,
        teamName: entry.teamName,
        teamSlug: entry.teamSlug,
        played: 0,
        won: 0,
        drawn: 0,
        lost: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        goalDifference: 0,
        points: 0,
      };

    if (entry.type === "match") {
      row.played += 1;
      row.goalsFor += entry.goalsFor;
      row.goalsAgainst += entry.goalsAgainst;

      if (entry.points === 3) {
        row.won += 1;
      } else if (entry.points === 1) {
        row.drawn += 1;
      } else {
        row.lost += 1;
      }
    }

    row.points += entry.points;
    map.set(entry.teamId, row);
  }

  return Array.from(map.values())
    .map((row) => ({
      ...row,
      goalDifference: row.goalsFor - row.goalsAgainst,
    }))
    .sort(
      (a, b) =>
        b.points - a.points ||
        b.goalDifference - a.goalDifference ||
        b.goalsFor - a.goalsFor ||
        a.teamName.localeCompare(b.teamName),
    );
}
