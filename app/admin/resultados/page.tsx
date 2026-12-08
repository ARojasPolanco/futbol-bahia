import { desc, eq } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/db";
import { matchResults, matches, teams } from "@/db/schema";
import { isAdmin } from "@/lib/admin";
import { formatMatchDate } from "@/lib/match";
import { correctResult } from "./actions";

export const dynamic = "force-dynamic";

const ERROR_MESSAGES: Record<string, string> = {
  permiso: "No tenés permisos para corregir resultados.",
  datos: "El resultado no es válido.",
  marcador: "Ingresá un marcador válido.",
  motivo: "Contá el motivo de la corrección.",
  estado: "El resultado ya no se puede corregir.",
};

type AdminResultsPageProps = {
  searchParams: Promise<{ ok?: string; error?: string }>;
};

export default async function AdminResultsPage({
  searchParams,
}: AdminResultsPageProps) {
  const session = await auth();

  if (!session?.user) {
    redirect("/");
  }

  if (!isAdmin(session.user.email)) {
    redirect("/");
  }

  const { ok, error } = await searchParams;
  const homeTeams = alias(teams, "results_home_teams");
  const awayTeams = alias(teams, "results_away_teams");
  const results = await db
    .select({
      result: matchResults,
      match: matches,
      homeTeam: homeTeams,
      awayTeam: awayTeams,
    })
    .from(matchResults)
    .innerJoin(matches, eq(matchResults.matchId, matches.id))
    .innerJoin(homeTeams, eq(matches.creatorTeamId, homeTeams.id))
    .leftJoin(awayTeams, eq(matches.opponentTeamId, awayTeams.id))
    .where(eq(matchResults.status, "confirmed"))
    .orderBy(desc(matchResults.confirmedAt))
    .limit(50);

  return (
    <main className="shell">
      <header className="topbar">
        <span className="brand">Fútbol Bahía</span>
        <nav className="topbar-nav">
          <Link href="/admin">Panel</Link>
          <Link href="/tabla">Tabla</Link>
          <Link href="/goleadores">Goleadores</Link>
          <Link href="/admin/canchas">Canchas</Link>
          <Link href="/admin/temporada">Temporada</Link>
          <Link href="/admin/disputas">Disputas</Link>
          <Link href="/admin/resultados">Resultados</Link>
          <Link href="/admin/reportes">Reportes</Link>
          <Link href="/admin/sanciones">Sanciones</Link>
          <Link href="/admin/auditoria">Auditoría</Link>
        </nav>
      </header>

      <p className="eyebrow">Administración</p>
      <h1 className="title">Resultados.</h1>
      <p className="lead">
        Corregí un marcador validado. Cada corrección queda versionada con
        motivo, autor y fecha, y recalcula la tabla.
      </p>

      {ok ? (
        <p className="success">
          Resultado corregido, tabla recalculada y versión guardada.
        </p>
      ) : null}

      {error ? (
        <p className="error" role="alert">
          {ERROR_MESSAGES[error] ?? "No pudimos corregir el resultado."}
        </p>
      ) : null}

      {results.length === 0 ? (
        <section className="panel">
          <p className="muted">No hay resultados validados.</p>
        </section>
      ) : (
        results.map(({ result, match, homeTeam, awayTeam }) => (
          <section key={result.id} className="panel">
            <div className="section-head">
              <div>
                <p className="eyebrow">
                  {match.format} · {formatMatchDate(match.scheduledAt)}
                </p>
                <h2>
                  {homeTeam.name} vs {awayTeam?.name ?? "Rival"}
                </h2>
              </div>
              <Link href={`/partidos/${match.id}`}>Ver partido</Link>
            </div>

            <p className="muted">
              Marcador actual: <strong>{result.homeScore}</strong> -{" "}
              <strong>{result.awayScore}</strong>
            </p>

            <form action={correctResult} className="form">
              <input type="hidden" name="resultId" value={result.id} />

              <div className="score-grid">
                <div>
                  <label htmlFor={`home-${result.id}`}>
                    {homeTeam.name}
                  </label>
                  <input
                    id={`home-${result.id}`}
                    name="homeScore"
                    type="number"
                    min={0}
                    max={99}
                    defaultValue={result.homeScore}
                    required
                  />
                </div>
                <span className="score-separator">-</span>
                <div>
                  <label htmlFor={`away-${result.id}`}>
                    {awayTeam?.name ?? "Rival"}
                  </label>
                  <input
                    id={`away-${result.id}`}
                    name="awayScore"
                    type="number"
                    min={0}
                    max={99}
                    defaultValue={result.awayScore}
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor={`reason-${result.id}`}>
                  Motivo de la corrección
                </label>
                <textarea
                  id={`reason-${result.id}`}
                  name="reason"
                  rows={2}
                  maxLength={500}
                  placeholder="Acta del complejo, error de carga, etc."
                  required
                />
              </div>

              <button className="button primary" type="submit">
                Corregir resultado
              </button>
            </form>
          </section>
        ))
      )}
    </main>
  );
}
