import { asc, eq } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/db";
import { matchResults, matches, teams } from "@/db/schema";
import { isAdmin } from "@/lib/admin";
import { formatMatchDate } from "@/lib/match";
import { resolveDispute } from "./actions";

export const dynamic = "force-dynamic";

const ERROR_MESSAGES: Record<string, string> = {
  permiso: "No tenés permisos para resolver disputas.",
  datos: "La resolución no es válida.",
  marcador: "Ingresá un marcador válido.",
  estado: "La disputa ya no está pendiente de resolución.",
};

type AdminDisputesPageProps = {
  searchParams: Promise<{ ok?: string; error?: string }>;
};

export default async function AdminDisputesPage({
  searchParams,
}: AdminDisputesPageProps) {
  const session = await auth();

  if (!session?.user) {
    redirect("/");
  }

  if (!isAdmin(session.user.email)) {
    redirect("/");
  }

  const { ok, error } = await searchParams;
  const homeTeams = alias(teams, "home_teams");
  const awayTeams = alias(teams, "away_teams");
  const disputes = await db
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
    .where(eq(matchResults.status, "disputed"))
    .orderBy(asc(matchResults.submittedAt));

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
      <h1 className="title">Disputas.</h1>
      <p className="lead">
        Revisá el motivo y la evidencia. Al resolver, la tabla y los
        goleadores se recalculan.
      </p>

      {ok ? (
        <p className="success">Disputa resuelta y tabla recalculada.</p>
      ) : null}

      {error ? (
        <p className="error" role="alert">
          {ERROR_MESSAGES[error] ?? "No pudimos resolver la disputa."}
        </p>
      ) : null}

      {disputes.length === 0 ? (
        <section className="panel">
          <p className="muted">No hay disputas pendientes.</p>
        </section>
      ) : (
        disputes.map(({ result, match, homeTeam, awayTeam }) => (
          <section key={result.id} className="panel dispute-panel">
            <div className="section-head">
              <div>
                <p className="eyebrow">
                  {match.format} · {formatMatchDate(match.scheduledAt)}
                </p>
                <h2>
                  {homeTeam.name} vs {awayTeam?.name ?? "Rival"}
                </h2>
              </div>
              <span className="role-pill">
                {match.isOfficial ? "Oficial" : "Amistoso"}
              </span>
            </div>

            <div className="score-display">
              <strong>{result.homeScore}</strong>
              <span>-</span>
              <strong>{result.awayScore}</strong>
            </div>

            <p className="notice">{result.disputeReason}</p>

            {result.disputeEvidenceUrl ? (
              <p>
                <a
                  href={result.disputeEvidenceUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Ver evidencia
                </a>
              </p>
            ) : (
              <p className="muted">Sin evidencia adjunta.</p>
            )}

            <form action={resolveDispute} className="form">
              <input type="hidden" name="resultId" value={result.id} />

              <div>
                <label htmlFor={`resolution-${result.id}`}>Resolución</label>
                <select
                  id={`resolution-${result.id}`}
                  name="resolution"
                  defaultValue="upheld"
                  required
                >
                  <option value="upheld">
                    Validar el resultado cargado
                  </option>
                  <option value="corrected">Corregir el marcador</option>
                  <option value="annulled">Anular el partido</option>
                </select>
              </div>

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
                  />
                </div>
              </div>

              <div>
                <label htmlFor={`note-${result.id}`}>
                  Nota de resolución (opcional)
                </label>
                <textarea
                  id={`note-${result.id}`}
                  name="note"
                  rows={2}
                  maxLength={500}
                  placeholder="Por qué se valida, corrige o anula."
                />
              </div>

              <button className="button primary" type="submit">
                Resolver disputa
              </button>
            </form>
          </section>
        ))
      )}
    </main>
  );
}
