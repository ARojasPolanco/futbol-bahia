import { and, asc, eq, gt } from "drizzle-orm";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { db } from "@/db";
import { matches, teams, venues } from "@/db/schema";
import {
  formatMatchDate,
  formatMatchPrice,
  MATCH_LEVEL_LABELS,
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
    <>
      <SiteHeader />
      <main className="shell">
        <section className="page-head">
          <div>
            <p className="eyebrow">Partidos</p>
            <h1 className="title">Buscando rival.</h1>
            <p className="lead">
              Partidos publicados por equipos de la liga. Postulate con tu
              equipo o invitá a un rival directo.
            </p>
          </div>
          <div className="page-head-meta">
            <Link className="button primary" href="/partidos/crear">
              Crear partido
            </Link>
          </div>
        </section>

        {openMatches.length === 0 ? (
          <section className="panel empty-state">
            <p className="eyebrow">Sin partidos abiertos</p>
            <h2>No hay partidos publicados.</h2>
            <p className="muted">
              Publicá el primero y dejá que los equipos se postulen.
            </p>
            <Link className="button primary" href="/partidos/crear">
              Crear partido
            </Link>
          </section>
        ) : (
          <section className="match-list">
            {openMatches.map(({ match, team, venue }) => {
              const day = match.scheduledAt.toLocaleDateString("es-AR", {
                day: "2-digit",
              });
              const month = match.scheduledAt
                .toLocaleDateString("es-AR", { month: "short" })
                .replace(".", "");

              return (
                <Link
                  key={match.id}
                  href={`/partidos/${match.id}`}
                  className="match-card"
                >
                  <div className="match-date">
                    <strong>{day}</strong>
                    <span>{month}</span>
                  </div>
                  <div className="match-body">
                    <div className="match-top">
                      <strong>{team.name}</strong>
                      <span className="role-pill">{match.format}</span>
                    </div>
                    <span>
                      {formatMatchDate(match.scheduledAt)} · {venue.name}
                    </span>
                    <span>
                      {MATCH_LEVEL_LABELS[match.level] ?? match.level} ·{" "}
                      {formatMatchPrice(match.pricePerTeam)} por equipo
                    </span>
                  </div>
                  <div className="match-side">
                    <span className="status-pill">Buscando rival</span>
                    <span className="match-arrow" aria-hidden="true">
                      →
                    </span>
                  </div>
                </Link>
              );
            })}
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
