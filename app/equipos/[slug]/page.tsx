import { and, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/db";
import {
  teamFormats,
  teamMemberships,
  teams,
  users,
} from "@/db/schema";
import { FormatPositions } from "@/components/format-positions";
import { PodiumBadge } from "@/components/podium-badge";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  BarChart,
  ComparisonChart,
  LineChart,
  SplitBar,
} from "@/components/stat-charts";
import {
  getTeamAwards,
  getTeamFormatPositions,
  getTeamSeasonStats,
} from "@/lib/results-service";
import {
  TEAM_ROLE_LABELS,
  TEAM_STATUS_LABELS,
  getTeamLimits,
} from "@/lib/team";

type TeamPublicPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamic = "force-dynamic";

export default async function TeamPublicPage({
  params,
}: TeamPublicPageProps) {
  const { slug } = await params;
  const [team] = await db
    .select()
    .from(teams)
    .where(eq(teams.slug, slug))
    .limit(1);

  if (!team) {
    notFound();
  }

  const formats = await db
    .select({ format: teamFormats.format })
    .from(teamFormats)
    .where(eq(teamFormats.teamId, team.id));

  const roster = await db
    .select({
      membership: teamMemberships,
      user: users,
    })
    .from(teamMemberships)
    .innerJoin(users, eq(teamMemberships.userId, users.id))
    .where(
      and(
        eq(teamMemberships.teamId, team.id),
        eq(teamMemberships.status, "active"),
      ),
    );

  roster.sort((a, b) => {
    const order: Record<string, number> = {
      captain: 0,
      subcaptain: 1,
      player: 2,
    };

    return (
      (order[a.membership.role] ?? 3) - (order[b.membership.role] ?? 3) ||
      (a.user.name ?? "").localeCompare(b.user.name ?? "")
    );
  });

  const captain = roster.find((row) => row.membership.role === "captain");
  const limits = getTeamLimits(team.format);
  const [formatPositions, awards, teamStats] = await Promise.all([
    getTeamFormatPositions(team.id),
    getTeamAwards(team.id),
    getTeamSeasonStats(team.id),
  ]);
  const recentTeamMatches = teamStats ? teamStats.history.slice(-8) : [];
  const cumulativePoints = recentTeamMatches.reduce<number[]>((acc, item) => {
    const previous = acc.length > 0 ? acc[acc.length - 1] : 0;
    acc.push(previous + item.points);
    return acc;
  }, []);
  const matchLabels = recentTeamMatches.map((item) =>
    item.scheduledAt.toLocaleDateString("es-AR", {
      day: "2-digit",
      month: "2-digit",
    }),
  );

  return (
    <>
      <SiteHeader />
      <main className="shell narrow">
        <Link className="back-link" href="/buscar">
          Volver a buscar
        </Link>

        <section className="profile-hero">
          {team.logoUrl ? (
            <img
              className="team-logo"
              src={team.logoUrl}
              alt=""
              width={88}
              height={88}
            />
          ) : (
            <div className="team-logo team-logo-fallback" aria-hidden="true">
              {team.name.slice(0, 1).toUpperCase()}
            </div>
          )}
          <div className="profile-hero-info">
            <p className="eyebrow">Equipo</p>
            <h1>{team.name}</h1>
            <p className="muted">
              {formats.map((row) => row.format).join(" · ") || team.format} ·{" "}
              {team.zone}
            </p>
            <p className="muted">
              {TEAM_STATUS_LABELS[team.status] ?? team.status} ·{" "}
              {roster.length} de {limits.max} jugadores
            </p>
            <div className="profile-actions">
              {captain ? (
                <Link
                  className="button tiny secondary"
                  href={`/jugadores/${captain.user.username}`}
                >
                  Capitán: @{captain.user.username}
                </Link>
              ) : null}
              <Link
                className="button tiny secondary"
                href={`/reportes/crear?equipo=${team.slug}`}
              >
                Reportar equipo
              </Link>
            </div>
          </div>
        </section>

        {teamStats && teamStats.played > 0 ? (
          <section className="panel">
            <div className="section-head">
              <div>
                <p className="eyebrow">{teamStats.seasonName}</p>
                <h2>Rendimiento</h2>
              </div>
              <span className="role-pill">{teamStats.played} PJ</span>
            </div>
            <p className="muted">
              Partidos oficiales con resultado validado en la temporada.
            </p>

            <div className="stat-grid">
              <div className="stat-card">
                <strong>{teamStats.played}</strong>
                <span>Partidos con resultado</span>
              </div>
              <div className="stat-card">
                <strong>{teamStats.won}</strong>
                <span>Victorias</span>
              </div>
              <div className="stat-card">
                <strong>{teamStats.goalsFor}</strong>
                <span>Goles a favor</span>
              </div>
              <div className="stat-card">
                <strong>{teamStats.goalsAgainst}</strong>
                <span>Goles en contra</span>
              </div>
            </div>

            <div className="chart-grid">
              <BarChart
                title="Puntos por partido"
                caption="Últimos partidos oficiales"
                data={recentTeamMatches.map((item) => ({
                  label: item.scheduledAt.toLocaleDateString("es-AR", {
                    day: "2-digit",
                    month: "2-digit",
                  }),
                  value: item.points,
                  tone:
                    item.result === "win"
                      ? "win"
                      : item.result === "draw"
                        ? "draw"
                        : "loss",
                  hint: `vs ${item.opponentName} · ${item.teamScore}-${item.opponentScore} · ${item.format}`,
                }))}
              />
              <SplitBar
                title="Resultados"
                caption="Partidos con resultado validado"
                segments={[
                  { label: "Victorias", value: teamStats.won, tone: "win" },
                  { label: "Empates", value: teamStats.drawn, tone: "draw" },
                  { label: "Derrotas", value: teamStats.lost, tone: "loss" },
                ]}
              />
            </div>

            <div className="chart-grid">
              <LineChart
                title="Puntos acumulados"
                caption="Evolución en los últimos partidos"
                values={cumulativePoints}
                labels={matchLabels}
              />
              <ComparisonChart
                title="Goles"
                caption="Temporada activa"
                rows={[
                  {
                    label: "A favor",
                    value: teamStats.goalsFor,
                    tone: "win",
                  },
                  {
                    label: "En contra",
                    value: teamStats.goalsAgainst,
                    tone: "loss",
                  },
                ]}
              />
            </div>
          </section>
        ) : null}

        <section className="panel">
          <div className="section-head">
            <div>
              <p className="eyebrow">Temporada activa</p>
              <h2>Posiciones por formato</h2>
            </div>
            <Link href="/tabla">Ver tabla</Link>
          </div>

        <FormatPositions positions={formatPositions} />

        {awards.length > 0 ? (
          <>
            <div className="section-head">
              <div>
                <p className="eyebrow">Podios</p>
                <h2>Copas ganadas</h2>
              </div>
            </div>
            <ul className="podium-list">
              {awards.map((award) => (
                <li
                  key={`${award.seasonId}-${award.format}-${award.position}`}
                  className="podium-row"
                >
                  <PodiumBadge position={award.position} />
                  <div>
                    <strong>
                      {award.format} · {award.seasonName}
                    </strong>
                    <span>
                      {award.points} pts · {award.played} PJ
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </>
        ) : null}

        <div className="section-head">
          <div>
            <p className="eyebrow">Plantel</p>
            <h2>Jugadores</h2>
          </div>
        </div>

        <div className="roster-list">
          {roster.map(({ membership, user }) => (
            <div key={membership.id} className="roster-row">
              <div className="roster-person">
                {user.image ? (
                  <img
                    className="avatar"
                    src={user.image}
                    alt=""
                    width={40}
                    height={40}
                  />
                ) : (
                  <div className="avatar avatar-fallback" aria-hidden="true">
                    {user.name?.slice(0, 1).toUpperCase() ?? "J"}
                  </div>
                )}
                <div>
                  <Link href={`/jugadores/${user.username}`}>
                    {user.name ?? "Jugador"}
                  </Link>
                  <span>
                    @{user.username}#{user.hashtag ?? "FUTB"}
                  </span>
                </div>
              </div>
              <span className="role-pill">
                {TEAM_ROLE_LABELS[membership.role] ?? membership.role}
              </span>
            </div>
          ))}
        </div>
      </section>
      </main>
      <SiteFooter />
    </>
  );
}
