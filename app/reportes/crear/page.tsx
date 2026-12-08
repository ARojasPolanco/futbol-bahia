import { eq } from "drizzle-orm";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/db";
import { matches, teams, users } from "@/db/schema";
import { ReportForm } from "@/components/report-form";
import { normalizeUsername } from "@/lib/username";
import { createReport } from "../actions";

export const dynamic = "force-dynamic";

type NewReportPageProps = {
  searchParams: Promise<{
    usuario?: string;
    equipo?: string;
    partido?: string;
  }>;
};

export default async function NewReportPage({
  searchParams,
}: NewReportPageProps) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  const { usuario, equipo, partido } = await searchParams;
  let targetLabel = "";
  let reportedUserId: string | undefined;
  let reportedTeamId: string | undefined;
  let matchId: string | undefined;
  let defaultCategory = "conduct";

  if (usuario) {
    const [user] = await db
      .select({
        id: users.id,
        name: users.name,
        username: users.username,
      })
      .from(users)
      .where(eq(users.username, normalizeUsername(usuario)))
      .limit(1);

    if (user) {
      reportedUserId = user.id;
      targetLabel = `${user.name ?? "Jugador"} (@${user.username})`;
    }
  } else if (equipo) {
    const [team] = await db
      .select({ id: teams.id, name: teams.name })
      .from(teams)
      .where(eq(teams.slug, equipo))
      .limit(1);

    if (team) {
      reportedTeamId = team.id;
      targetLabel = team.name;
    }
  } else if (partido) {
    const [row] = await db
      .select({
        id: matches.id,
        format: matches.format,
        creatorName: teams.name,
        opponentTeamId: matches.opponentTeamId,
      })
      .from(matches)
      .innerJoin(teams, eq(matches.creatorTeamId, teams.id))
      .where(eq(matches.id, partido))
      .limit(1);

    if (row) {
      matchId = row.id;
      defaultCategory = "result";
      targetLabel = `${row.creatorName} (${row.format})`;
    }
  }

  return (
    <main className="shell narrow">
      <Link className="back-link" href="/reportes">
        Volver a reportes
      </Link>

      <p className="eyebrow">Reportes</p>
      <h1 className="title">Crear reporte.</h1>
      <p className="lead">
        El reporte solo lo ven las partes y soporte. La persona o el equipo
        reportado recibe una notificación y puede responder.
      </p>

      {!targetLabel ? (
        <section className="panel">
          <p className="muted">
            Elegí un jugador, equipo o partido para reportar.
          </p>
          <Link className="button secondary" href="/buscar">
            Buscar jugadores
          </Link>
        </section>
      ) : (
        <section className="panel">
          <ReportForm
            action={createReport}
            targetLabel={targetLabel}
            defaultCategory={defaultCategory}
            reportedUserId={reportedUserId}
            reportedTeamId={reportedTeamId}
            matchId={matchId}
          />
        </section>
      )}
    </main>
  );
}
