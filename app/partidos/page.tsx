import { and, asc, eq, gt } from "drizzle-orm";
import Link from "next/link";
import { db } from "@/db";
import { matches, teams, venues } from "@/db/schema";
import {
  formatMatchDate,
  formatMatchPrice,
  MATCH_LEVEL_LABELS,
  MATCH_STATUS_LABELS,
} from "@/lib/match";

export const dynamic = "force-dynamic";

export default async function MatchesPage() {
  const openMatches = await db
    .select({
      match: matches,
      team: teams,
      venue: venues,
    })
    .from(matches)
    .innerJoin(teams, eq(matches.creatorTeamId, teams.id))
    .innerJoin(venues, eq(matches.venueId, venues.id))
    .where(
      and(
        eq(matches.status, "published_open"),
        gt(matches.scheduledAt, new Date()),
      ),
    )
    .orderBy(asc(matches.scheduledAt));

  return (
    <main className="shell">
      <header className="topbar">
        <span className="brand">Fútbol Bahía</span>
        <nav className="topbar-nav">
          <Link href="/tabla">Tabla</Link>
          <Link href="/canchas">Canchas</Link>
          <Link href="/equipo">Mi equipo</Link>
          <Link href="/cuenta">Mi cuenta</Link>
        </nav>
      </header>

      <p className="eyebrow">Partidos</p>
      <div className="section-head">
        <div>
          <h1 className="title">Buscando rival.</h1>
          <p className="lead">
            Partidos publicados por equipos. Postulate con tu equipo.
          </p>
        </div>
        <Link className="button primary" href="/partidos/crear">
          Crear partido
        </Link>
      </div>

      {openMatches.length === 0 ? (
        <section className="panel">
          <p className="muted">No hay partidos publicados.</p>
        </section>
      ) : (
        <section className="player-list">
          {openMatches.map(({ match, team, venue }) => (
            <Link
              key={match.id}
              href={`/partidos/${match.id}`}
              className="player-card"
            >
              <div className="avatar avatar-fallback" aria-hidden="true">
                {team.name.slice(0, 1).toUpperCase()}
              </div>
              <div>
                <strong>{team.name}</strong>
                <span>
                  {match.format} · {formatMatchDate(match.scheduledAt)} ·{" "}
                  {venue.name}
                </span>
                <span>
                  {MATCH_LEVEL_LABELS[match.level] ?? match.level} ·{" "}
                  {formatMatchPrice(match.pricePerTeam)} por equipo
                </span>
              </div>
              <span className="role-pill">
                {MATCH_STATUS_LABELS[match.status] ?? match.status}
              </span>
            </Link>
          ))}
        </section>
      )}
    </main>
  );
}
