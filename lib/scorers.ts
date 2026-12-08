export type GoalAttributionInput = {
  teamId: string;
  type: "goal" | "own_goal";
};

export type ScorerEventInput = {
  playerId: string | null;
  playerName: string | null;
  username: string | null;
  teamId: string;
  teamName: string;
  teamSlug: string;
  type: string;
};

export type ScorerRow = {
  playerId: string;
  playerName: string;
  username: string;
  teamId: string;
  teamName: string;
  teamSlug: string;
  goals: number;
};

export function countAttributedGoals(
  events: GoalAttributionInput[],
  teamId: string,
): number {
  return events.filter((event) => event.teamId === teamId).length;
}

export function validateGoalAttribution(
  homeTeamId: string,
  awayTeamId: string,
  homeScore: number,
  awayScore: number,
  events: GoalAttributionInput[],
): string | null {
  const homeGoals = countAttributedGoals(events, homeTeamId);
  const awayGoals = countAttributedGoals(events, awayTeamId);

  if (homeGoals > homeScore || awayGoals > awayScore) {
    return "Los goles atribuidos no pueden superar el marcador.";
  }

  return null;
}

export function buildScorers(events: ScorerEventInput[]): ScorerRow[] {
  const map = new Map<string, ScorerRow>();

  for (const event of events) {
    if (event.type !== "goal" || !event.playerId) {
      continue;
    }

    const row =
      map.get(event.playerId) ??
      {
        playerId: event.playerId,
        playerName: event.playerName ?? "Jugador",
        username: event.username ?? "jugador",
        teamId: event.teamId,
        teamName: event.teamName,
        teamSlug: event.teamSlug,
        goals: 0,
      };

    row.goals += 1;
    map.set(event.playerId, row);
  }

  return Array.from(map.values()).sort(
    (a, b) =>
      b.goals - a.goals ||
      a.playerName.localeCompare(b.playerName) ||
      a.username.localeCompare(b.username),
  );
}
