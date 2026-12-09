import { and, count, desc, eq, gte, inArray, isNotNull, isNull } from "drizzle-orm";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/db";
import {
  analyticsEvents,
  appeals,
  matchResults,
  matches,
  reports,
  sanctions,
  teams,
  users,
} from "@/db/schema";
import { isAdmin } from "@/lib/admin";
import {
  getTeamRetention,
  percentage,
} from "@/lib/analytics-metrics";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/");
  }

  if (!isAdmin(session.user.email)) {
    redirect("/");
  }

  const start30 = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const start60 = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000);
  const [
    [usersCount],
    [usersWithUsername],
    [completeProfiles],
    [teamsCount],
    [matchesCount],
    [openMatches],
    [validatedOfficial],
    [confirmedResults],
    [disputedResults],
    [openReports],
    [activeSanctions],
    [pendingAppeals],
    events,
    recentMatches,
  ] = await Promise.all([
    db.select({ value: count() }).from(users),
    db
      .select({ value: count() })
      .from(users)
      .where(isNotNull(users.username)),
    db
      .select({ value: count() })
      .from(users)
      .where(
        and(
          isNotNull(users.birthdate),
          isNotNull(users.foot),
          isNotNull(users.zone),
        ),
      ),
    db.select({ value: count() }).from(teams),
    db.select({ value: count() }).from(matches),
    db
      .select({ value: count() })
      .from(matches)
      .where(
        and(
          eq(matches.status, "published_open"),
          isNull(matches.opponentTeamId),
        ),
      ),
    db
      .select({ value: count() })
      .from(matches)
      .where(
        and(eq(matches.status, "validated"), eq(matches.isOfficial, true)),
      ),
    db
      .select({ value: count() })
      .from(matchResults)
      .where(eq(matchResults.status, "confirmed")),
    db
      .select({ value: count() })
      .from(matchResults)
      .where(eq(matchResults.status, "disputed")),
    db
      .select({ value: count() })
      .from(reports)
      .where(inArray(reports.status, ["open", "responded"])),
    db
      .select({ value: count() })
      .from(sanctions)
      .where(eq(sanctions.status, "active")),
    db
      .select({ value: count() })
      .from(appeals)
      .where(eq(appeals.status, "pending")),
    db
      .select({
        name: analyticsEvents.name,
        total: count(),
      })
      .from(analyticsEvents)
      .where(gte(analyticsEvents.createdAt, start30))
      .groupBy(analyticsEvents.name)
      .orderBy(desc(count())),
    db
      .select({
        creatorTeamId: matches.creatorTeamId,
        opponentTeamId: matches.opponentTeamId,
        scheduledAt: matches.scheduledAt,
      })
      .from(matches)
      .where(
        and(
          eq(matches.status, "validated"),
          eq(matches.isOfficial, true),
          gte(matches.scheduledAt, start60),
        ),
      ),
  ]);

  const retention = getTeamRetention(
    recentMatches.flatMap((match) => [
      { teamId: match.creatorTeamId, scheduledAt: match.scheduledAt },
      ...(match.opponentTeamId
        ? [{ teamId: match.opponentTeamId, scheduledAt: match.scheduledAt }]
        : []),
    ]),
  );
  const confirmationRate = percentage(
    confirmedResults.value,
    confirmedResults.value + disputedResults.value,
  );

  const metrics = [
    { label: "Jugadores", value: usersCount.value },
    {
      label: "Activación",
      value: `${percentage(usersWithUsername.value, usersCount.value)}%`,
    },
    {
      label: "Perfiles completos",
      value: `${percentage(completeProfiles.value, usersCount.value)}%`,
    },
    { label: "Equipos", value: teamsCount.value },
    { label: "Partidos", value: matchesCount.value },
    { label: "Partidos abiertos", value: openMatches.value },
    { label: "Oficiales validados", value: validatedOfficial.value },
    {
      label: "Confirmación sin disputa",
      value: `${confirmationRate}%`,
    },
    {
      label: "Equipos activos 30 días",
      value: retention.activeTeams,
    },
    {
      label: "Retención 30 días",
      value: `${retention.retentionRate}%`,
    },
    { label: "Reportes abiertos", value: openReports.value },
    { label: "Sanciones activas", value: activeSanctions.value },
    { label: "Apelaciones pendientes", value: pendingAppeals.value },
  ];

  return (
    <main className="shell">
      <header className="topbar">
        <span className="brand">Fútbol Bahía</span>
        <nav className="topbar-nav">
          <Link href="/admin">Panel</Link>
          <Link href="/admin/usuarios">Usuarios</Link>
          <Link href="/admin/equipos">Equipos</Link>
          <Link href="/admin/reportes">Reportes</Link>
          <Link href="/admin/sanciones">Sanciones</Link>
          <Link href="/admin/analitica">Analítica</Link>
        </nav>
      </header>

      <p className="eyebrow">Administración</p>
      <h1 className="title">Analítica.</h1>
      <p className="lead">
        Activación, partidos, confirmación y retención de los últimos 30 días.
      </p>

      <section className="panel">
        <p className="eyebrow">Métricas</p>
        <h2>Estado de la beta</h2>
        <div className="stat-grid">
          {metrics.map((metric) => (
            <div key={metric.label} className="stat-card">
              <strong>{metric.value}</strong>
              <span>{metric.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="panel">
        <p className="eyebrow">Eventos</p>
        <h2>Últimos 30 días</h2>
        {events.length === 0 ? (
          <p className="muted">
            Todavía no hay eventos registrados en los últimos 30 días.
          </p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Evento</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {events.map((event) => (
                  <tr key={event.name}>
                    <td>{event.name}</td>
                    <td>
                      <strong>{event.total}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
