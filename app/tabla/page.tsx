import Link from "next/link";
import { auth } from "@/auth";
import { PodiumBadge } from "@/components/podium-badge";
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
      <main className="shell">
        <header className="topbar">
          <span className="brand">Fútbol Bahía</span>
          <nav className="topbar-nav">
            <Link href="/partidos">Partidos</Link>
            <Link href="/goleadores">Goleadores</Link>
            <Link href="/podios">Podios</Link>
            <Link href="/equipo">Mi equipo</Link>
            <Link href="/cuenta">Mi cuenta</Link>
          </nav>
        </header>

        <p className="eyebrow">Tabla</p>
        <h1 className="title">Todavía no hay temporada activa.</h1>
        {session?.user && isAdmin(session.user.email) ? (
          <Link className="button primary" href="/admin/temporada">
            Crear temporada
          </Link>
        ) : null}
      </main>
    );
  }

  const standings = await getStandings(season.id, selectedFormat);
  const hasQualifiedTeams = standings.some((row) => row.played >= 5);

  return (
    <main className="shell">
      <header className="topbar">
        <span className="brand">Fútbol Bahía</span>
        <nav className="topbar-nav">
          <Link href="/partidos">Partidos</Link>
          <Link href="/canchas">Canchas</Link>
          <Link href="/goleadores">Goleadores</Link>
          <Link href="/podios">Podios</Link>
          <Link href="/equipo">Mi equipo</Link>
          <Link href="/cuenta">Mi cuenta</Link>
        </nav>
      </header>

      <p className="eyebrow">Temporada activa</p>
      <h1 className="title">{season.name}</h1>
      <p className="lead">
        {season.startsAt.toLocaleDateString("es-AR")} al{" "}
        {season.endsAt.toLocaleDateString("es-AR")} · Los 3 primeros de cada
        formato llevan insignia a partir de 5 partidos.
      </p>

      <nav className="format-tabs" aria-label="Formatos">
        {Object.keys(TEAM_FORMATS).map((format) => (
          <Link
            key={format}
            href={`/tabla?formato=${format}`}
            className={`format-tab${selectedFormat === format ? " active" : ""}`}
          >
            {format}
          </Link>
        ))}
      </nav>

      <section className="panel table-panel">
        <div className="section-head">
          <div>
            <p className="eyebrow">División</p>
            <h2>Tabla {selectedFormat}</h2>
          </div>
          <span className="role-pill">
            {standings.length} equipos
          </span>
        </div>
        {standings.length === 0 ? (
          <p className="muted">
            Todavía no hay resultados oficiales confirmados en{" "}
            {selectedFormat}.
          </p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Equipo</th>
                  <th>PJ</th>
                  <th>PG</th>
                  <th>PE</th>
                  <th>PP</th>
                  <th>GF</th>
                  <th>GC</th>
                  <th>DG</th>
                  <th>PTS</th>
                </tr>
              </thead>
              <tbody>
                {standings.map((row, index) => {
                  const showBadge =
                    index < 3 && hasQualifiedTeams && row.played >= 5;

                  return (
                    <tr key={row.teamId}>
                      <td>
                        {showBadge ? (
                          <PodiumBadge
                            position={(index + 1) as 1 | 2 | 3}
                          />
                        ) : (
                          index + 1
                        )}
                      </td>
                      <td>
                        <Link href={`/equipos/${row.teamSlug}`}>
                          {row.teamName}
                        </Link>
                      </td>
                      <td>{row.played}</td>
                      <td>{row.won}</td>
                      <td>{row.drawn}</td>
                      <td>{row.lost}</td>
                      <td>{row.goalsFor}</td>
                      <td>{row.goalsAgainst}</td>
                      <td>{row.goalDifference}</td>
                      <td>
                        <strong>{row.points}</strong>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
