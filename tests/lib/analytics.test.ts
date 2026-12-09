import { describe, expect, it } from "vitest";
import {
  getTeamRetention,
  percentage,
} from "@/lib/analytics-metrics";

describe("analytics metrics", () => {
  it("calcula porcentajes sin dividir por cero", () => {
    expect(percentage(8, 10)).toBe(80);
    expect(percentage(0, 0)).toBe(0);
  });

  it("calcula equipos activos y retención de 30 días", () => {
    const now = new Date("2026-12-09T12:00:00Z");
    const result = getTeamRetention(
      [
        { teamId: "a", scheduledAt: new Date("2026-12-01T12:00:00Z") },
        { teamId: "a", scheduledAt: new Date("2026-11-01T12:00:00Z") },
        { teamId: "b", scheduledAt: new Date("2026-12-05T12:00:00Z") },
        { teamId: "c", scheduledAt: new Date("2026-11-05T12:00:00Z") },
      ],
      now,
    );

    expect(result.activeTeams).toBe(2);
    expect(result.returningTeams).toBe(1);
    expect(result.retentionRate).toBe(50);
  });
});
