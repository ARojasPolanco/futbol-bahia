export function percentage(part: number, total: number): number {
  if (total <= 0) {
    return 0;
  }

  return Math.round((part / total) * 100);
}

type MatchLike = {
  teamId: string;
  scheduledAt: Date;
};

export function getTeamRetention(
  matches: MatchLike[],
  now = new Date(),
  days = 30,
): {
  activeTeams: number;
  returningTeams: number;
  retentionRate: number;
} {
  const activeStart = now.getTime() - days * 24 * 60 * 60 * 1000;
  const previousStart = now.getTime() - days * 2 * 24 * 60 * 60 * 1000;
  const active = new Set<string>();
  const previous = new Set<string>();

  for (const match of matches) {
    const time = match.scheduledAt.getTime();

    if (time >= activeStart && time <= now.getTime()) {
      active.add(match.teamId);
    } else if (time >= previousStart && time < activeStart) {
      previous.add(match.teamId);
    }
  }

  let returning = 0;

  for (const teamId of active) {
    if (previous.has(teamId)) {
      returning += 1;
    }
  }

  return {
    activeTeams: active.size,
    returningTeams: returning,
    retentionRate: percentage(returning, active.size),
  };
}
