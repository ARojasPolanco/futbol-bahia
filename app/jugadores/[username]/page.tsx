import { eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { BarChart, LineChart, SplitBar } from "@/components/stat-charts";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getPlayerSeasonStats } from "@/lib/results-service";
import { normalizeUsername } from "@/lib/username";

type PlayerPageProps = {
  params: Promise<{ username: string }>;
};

export const dynamic = "force-dynamic";

export default async function PlayerPage({ params }: PlayerPageProps) {
  const { username } = await params;
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.username, normalizeUsername(username)))
    .limit(1);

  if (!user) {
    notFound();
  }

  const avatarUrl = user.profilePhotoUrl ?? user.image;
  const stats = await getPlayerSeasonStats(user.id);
  const recentMatches = stats ? [...stats.history].reverse() : [];
  const cumulativeGoals = recentMatches.reduce<number[]>((acc, item) => {
    const previous = acc.length > 0 ? acc[acc.length - 1] : 0;
    acc.push(previous + item.goals);
    return acc;
  }, []);
  const matchLabels = recentMatches.map((item) =>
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
          {avatarUrl ? (
            <img className="avatar avatar-profile" src={avatarUrl} alt="" />
          ) : (
            <div
              className="avatar avatar-profile avatar-fallback"
              aria-hidden="true"
            >
              {user.name?.slice(0, 1).toUpperCase() ?? "J"}
            </div>
          )}
          <div className="profile-hero-info">
            <p className="eyebrow">Jugador</p>
            <h1>{user.name ?? "Jugador"}</h1>
            <p className="muted">
              @{user.username}#{user.hashtag ?? "FUTB"}
            </p>
            <div className="profile-actions">
              <Link
                className="button tiny secondary"
                href={`/reportes/crear?usuario=${user.username}`}
              >
                Reportar jugador
              </Link>
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="section-head">
            <div>
              <p className="eyebrow">Perfil deportivo</p>
              <h2>Cómo juega</h2>
            </div>
          </div>

          <dl className="detail-grid">
            <div>
              <dt>Pie hábil</dt>
              <dd>{user.foot ?? "Sin completar"}</dd>
            </div>
            <div>
              <dt>Posiciones</dt>
              <dd>
                {user.positions.length > 0
                  ? user.positions.join(", ")
                  : "Sin completar"}
              </dd>
            </div>
            <div>
              <dt>Formato y nivel</dt>
              <dd>
                {user.playFormat && user.level
                  ? `${user.playFormat} · ${user.level}`
                  : "Sin completar"}
              </dd>
            </div>
            <div>
              <dt>Zona</dt>
              <dd>{user.zone ?? "Sin completar"}</dd>
            </div>
            <div>
              <dt>Disponibilidad</dt>
              <dd>{user.availability ?? "Sin completar"}</dd>
            </div>
            <div>
              <dt>Bio</dt>
              <dd>{user.bio ?? "Sin completar"}</dd>
            </div>
          </dl>
        </section>

        {stats ? (
          <section className="panel">
            <div className="section-head">
              <div>
                <p className="eyebrow">{stats.seasonName}</p>
                <h2>Estadísticas</h2>
              </div>
            </div>

            <div className="stat-grid">
              <div className="stat-card">
                <strong>{stats.played}</strong>
                <span>Partidos jugados</span>
              </div>
              <div className="stat-card">
                <strong>{stats.goals}</strong>
                <span>Goles</span>
              </div>
              <div className="stat-card">
                <strong>{stats.average.toLocaleString("es-AR")}</strong>
                <span>Goles por partido</span>
              </div>
            </div>

            <div className="chart-grid">
              <BarChart
                title="Goles por partido"
                caption="Últimos partidos oficiales"
                data={recentMatches.map((item) => ({
                  label: item.scheduledAt.toLocaleDateString("es-AR", {
                    day: "2-digit",
                    month: "2-digit",
                  }),
                  value: item.goals,
                  hint: `${item.opponentName} · ${item.scheduledAt.toLocaleDateString("es-AR")}`,
                }))}
              />
              <SplitBar
                title="Resultados del equipo"
                caption="Partidos con resultado validado"
                segments={[
                  { label: "Victorias", value: stats.won, tone: "win" },
                  { label: "Empates", value: stats.drawn, tone: "draw" },
                  { label: "Derrotas", value: stats.lost, tone: "loss" },
                ]}
              />
            </div>

            <LineChart
              title="Goles acumulados"
              caption="Evolución en los últimos partidos"
              values={cumulativeGoals}
              labels={matchLabels}
            />

            <p className="eyebrow">Últimos partidos</p>
            {stats.history.length === 0 ? (
              <p className="muted">
                Todavía no hay partidos oficiales validados en esta temporada.
              </p>
            ) : (
              <div className="roster-list">
                {stats.history.map((item) => (
                  <div key={item.matchId} className="roster-row">
                    <div>
                      <strong>
                        vs{" "}
                        <Link href={`/equipos/${item.opponentSlug}`}>
                          {item.opponentName}
                        </Link>
                      </strong>
                      <span>
                        {item.format} ·{" "}
                        {item.scheduledAt.toLocaleDateString("es-AR")}
                      </span>
                    </div>
                    <span className="role-pill">
                      {item.teamScore} - {item.opponentScore}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        ) : null}
      </main>
      <SiteFooter />
    </>
  );
}
