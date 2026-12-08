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
import {
  getTeamAwards,
  getTeamFormatPositions,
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
  const [formatPositions, awards] = await Promise.all([
    getTeamFormatPositions(team.id),
    getTeamAwards(team.id),
  ]);

  return (
    <main className="shell narrow">
      <Link className="back-link" href="/buscar">
        Volver a buscar
      </Link>

      <section className="panel profile-panel">
        <div className="profile-head">
          {team.logoUrl ? (
            <img
              className="avatar"
              src={team.logoUrl}
              alt=""
              width={80}
              height={80}
            />
          ) : (
            <div className="avatar avatar-fallback" aria-hidden="true">
              {team.name.slice(0, 1).toUpperCase()}
            </div>
          )}
          <div>
            <h1 className="profile-title">{team.name}</h1>
            <p className="muted">
              {formats.map((row) => row.format).join(" · ") || team.format} ·{" "}
              {team.zone}
            </p>
            <p className="muted">
              {TEAM_STATUS_LABELS[team.status] ?? team.status} ·{" "}
              {roster.length} de {limits.max} jugadores
            </p>
          </div>
        </div>

        {captain ? (
          <p className="muted">
            Capitán:{" "}
            <Link href={`/jugadores/${captain.user.username}`}>
              @{captain.user.username}#{captain.user.hashtag ?? "FUTB"}
            </Link>
          </p>
        ) : null}

        <p>
          <Link
            className="button tiny"
            href={`/reportes/crear?equipo=${team.slug}`}
          >
            Reportar equipo
          </Link>
        </p>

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
  );
}
