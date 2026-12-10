import Link from "next/link";
import { auth } from "@/auth";
import { PodiumBadge } from "@/components/podium-badge";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { isAdmin } from "@/lib/admin";
import { isTeamFormat, TEAM_FORMATS } from "@/lib/team";
import {
  autoConfirmPendingResults,
  getActiveSeason,
  getStandings,
} from "@/lib/results-service";

export const dynamic = "force-dynamic";

type StandingsPageProps = {
  searchParams: Promise<{ formato?: string }>;
};

export default async function StandingsPage({
  searchParams,
}: StandingsPageProps) {
  await autoConfirmPendingResults();

  const { formato } = await searchParams;
  const selectedFormat = isTeamFormat(formato ?? "")
    ? (formato as keyof typeof TEAM_FORMATS)
    : "F5";
  const session = await auth();
  const season = await getActiveSeason();

  if (!season) {
    return (
      <>
        <SiteHeader />
        <main className="shell">
          <section className="empty-state">
            <p className="eyebrow">Tabla</p>
            <h1 className="title">Todavía no hay temporada activa.</h1>
            <p className="lead">
              Cuando administración abra una temporada, acá vas a ver la tabla
              de cada formato.
            </p>
            {session?.user && isAdmin(session.user.email) ? (
              <Link className="button primary" href="/admin/temporada">
                Crear temporada
              </Link>
            ) : null}
          </section>
        </main>
        <SiteFooter />
      </>
    );
  }

  const standings = await getStandings(season.id, selectedFormat);
  const hasQualifiedTeams = standings.some((row) => row.played >= 5);

  return (
    <>
      <SiteHeader />
      <main className="shell">
        <section className="page-head">
          <div>
            <p className="eyebrow">Temporada activa</p>
            <h1 className="title">Tabla de posiciones.</h1>
            <p className="lead">
              {season.name} · {season.startsAt.toLocaleDateString("es-AR")} al{" "}
              {season.endsAt.toLocaleDateString("es-AR")}
            </p>
          </div>
          <div className="page-head-meta">
            <span className="season-pill">
              Los 3 primeros llevan copa desde 5 partidos
            </span>
          </div>
        </section>

        <nav className="format-tabs" aria-label="Formatos">
          {Object.keys(TEAM_FORMATS).map((format) => (
            <Link
              key={format}
              href={`/tabla?formato=${format}`}
              className={`format-tab${
                selectedFormat === format ? " active" : ""
              }`}
            >
              {format}
            </Link>
          ))}
        </nav>

        <section className="panel table-panel">
          <div className="section-head">
            <div>
              <p className="eyebrow">División {selectedFormat}</p>
              <h2>Tabla {selectedFormat}</h2>
            </div>
            <span className="role-pill">
              {standings.length} equipos
            </span>
          </div>

          {standings.length === 0 ? (
            <div className="empty-state compact">
              <p className="muted">
                Todavía no hay resultados oficiales confirmados en{" "}
                {selectedFormat}.
              </p>
              <Link className="button secondary" href="/partidos">
                Ver partidos
              </Link>
            </div>
          ) : (
            <>
              <div className="table-wrap">
                <table className="standings-table">
                  <thead>
                    <tr>
                      <th className="col-rank">#</th>
                      <th>Equipo</th>
                      <th>PJ</th>
                      <th className="col-optional">PG</th>
                      <th className="col-optional">PE</th>
                      <th className="col-optional">PP</th>
                      <th className="col-optional">GF</th>
                      <th className="col-optional">GC</th>
                      <th>DG</th>
                      <th className="col-points">PTS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {standings.map((row, index) => {
                      const showBadge =
                        index < 3 && hasQualifiedTeams && row.played >= 5;

                      return (
                        <tr
                          key={row.teamId}
                          className={index < 3 ? "top-row" : undefined}
                        >
                          <td className="col-rank">
                            {showBadge ? (
                              <PodiumBadge
                                position={(index + 1) as 1 | 2 | 3}
                              />
                            ) : (
                              <span className="rank-number">{index + 1}</span>
                            )}
                          </td>
                          <td>
                            <Link
                              className="table-team"
                              href={`/equipos/${row.teamSlug}`}
                            >
                              {row.teamName}
                            </Link>
                          </td>
                          <td>{row.played}</td>
                          <td className="col-optional">{row.won}</td>
                          <td className="col-optional">{row.drawn}</td>
                          <td className="col-optional">{row.lost}</td>
                          <td className="col-optional">{row.goalsFor}</td>
                          <td className="col-optional">{row.goalsAgainst}</td>
                          <td>{row.goalDifference}</td>
                          <td className="col-points">
                            <strong>{row.points}</strong>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="table-legend">
                PJ: partidos jugados · DG: diferencia de gol · PTS: puntos.
                Solo cuentan partidos oficiales validados.
              </p>
            </>
          )}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
