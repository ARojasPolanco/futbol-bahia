import Link from "next/link";
import { auth } from "@/auth";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { isAdmin } from "@/lib/admin";
import { isTeamFormat, TEAM_FORMATS } from "@/lib/team";
import {
  autoConfirmPendingResults,
  getActiveSeason,
  getTopScorers,
} from "@/lib/results-service";

export const dynamic = "force-dynamic";

type ScorersPageProps = {
  searchParams: Promise<{ formato?: string }>;
};

export default async function ScorersPage({
  searchParams,
}: ScorersPageProps) {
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
            <p className="eyebrow">Goleadores</p>
            <h1 className="title">Todavía no hay temporada activa.</h1>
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

  const scorers = await getTopScorers(season.id, selectedFormat);

  return (
    <>
      <SiteHeader />
      <main className="shell">
        <section className="page-head">
          <div>
            <p className="eyebrow">Temporada activa</p>
            <h1 className="title">Goleadores.</h1>
            <p className="lead">
              {season.name} · Solo goles de jugadores registrados en partidos
              oficiales validados.
            </p>
          </div>
          <div className="page-head-meta">
            <span className="season-pill">
              Invitados y autogoles no suman
            </span>
          </div>
        </section>

        <nav className="format-tabs" aria-label="Formatos">
          {Object.keys(TEAM_FORMATS).map((format) => (
            <Link
              key={format}
              href={`/goleadores?formato=${format}`}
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
              <h2>Tabla de goleadores</h2>
            </div>
            <span className="role-pill">{scorers.length} jugadores</span>
          </div>

          {scorers.length === 0 ? (
            <div className="empty-state compact">
              <p className="muted">
                Todavía no hay goles registrados en {selectedFormat}.
              </p>
              <Link className="button secondary" href="/partidos">
                Ver partidos
              </Link>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="standings-table scorers-table">
                <thead>
                  <tr>
                    <th className="col-rank">#</th>
                    <th>Jugador</th>
                    <th>Equipo</th>
                    <th className="col-points">Goles</th>
                  </tr>
                </thead>
                <tbody>
                  {scorers.map((row, index) => (
                    <tr
                      key={row.playerId}
                      className={index < 3 ? "top-row" : undefined}
                    >
                      <td className="col-rank">
                        <span className="rank-number">{index + 1}</span>
                      </td>
                      <td>
                        <Link
                          className="table-team"
                          href={`/jugadores/${row.username}`}
                        >
                          {row.playerName}
                        </Link>
                      </td>
                      <td>
                        <Link
                          className="table-secondary"
                          href={`/equipos/${row.teamSlug}`}
                        >
                          {row.teamName}
                        </Link>
                      </td>
                      <td className="col-points">
                        <strong>{row.goals}</strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
