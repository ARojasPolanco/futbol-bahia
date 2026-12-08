import Link from "next/link";
import { auth } from "@/auth";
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

export default async function ScorersPage({ searchParams }: ScorersPageProps) {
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
            <Link href="/tabla">Tabla</Link>
            <Link href="/partidos">Partidos</Link>
            <Link href="/equipo">Mi equipo</Link>
            <Link href="/cuenta">Mi cuenta</Link>
          </nav>
        </header>

        <p className="eyebrow">Goleadores</p>
        <h1 className="title">Todavía no hay temporada activa.</h1>
        {session?.user && isAdmin(session.user.email) ? (
          <Link className="button primary" href="/admin/temporada">
            Crear temporada
          </Link>
        ) : null}
      </main>
    );
  }

  const scorers = await getTopScorers(season.id, selectedFormat);

  return (
    <main className="shell">
      <header className="topbar">
        <span className="brand">Fútbol Bahía</span>
        <nav className="topbar-nav">
          <Link href="/tabla">Tabla</Link>
          <Link href="/goleadores">Goleadores</Link>
          <Link href="/podios">Podios</Link>
          <Link href="/partidos">Partidos</Link>
          <Link href="/equipo">Mi equipo</Link>
          <Link href="/cuenta">Mi cuenta</Link>
        </nav>
      </header>

      <p className="eyebrow">Temporada activa</p>
      <h1 className="title">{season.name}</h1>
      <p className="lead">
        Goles de jugadores registrados en partidos oficiales validados. Los
        goles de invitados y los autogoles no suman en esta tabla.
      </p>

      <nav className="format-tabs" aria-label="Formatos">
        {Object.keys(TEAM_FORMATS).map((format) => (
          <Link
            key={format}
            href={`/goleadores?formato=${format}`}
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
            <h2>Goleadores {selectedFormat}</h2>
          </div>
          <span className="role-pill">{scorers.length} jugadores</span>
        </div>

        {scorers.length === 0 ? (
          <p className="muted">
            Todavía no hay goles registrados en {selectedFormat}.
          </p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Jugador</th>
                  <th>Equipo</th>
                  <th>Goles</th>
                </tr>
              </thead>
              <tbody>
                {scorers.map((row, index) => (
                  <tr key={row.playerId}>
                    <td>{index + 1}</td>
                    <td>
                      <Link href={`/jugadores/${row.username}`}>
                        {row.playerName}
                      </Link>
                    </td>
                    <td>
                      <Link href={`/equipos/${row.teamSlug}`}>
                        {row.teamName}
                      </Link>
                    </td>
                    <td>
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
  );
}
