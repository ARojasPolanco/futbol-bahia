import { and, eq } from "drizzle-orm";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/db";
import { teamFormats, teamMemberships, teams, venues } from "@/db/schema";
import { MatchForm } from "@/components/match-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { isVenueAdmin } from "@/lib/admin";
import { createMatch } from "../actions";

export const dynamic = "force-dynamic";

export default async function CreateMatchPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/");
  }

  if (!session.user.username) {
    redirect("/onboarding/username");
  }

  const [membership] = await db
    .select()
    .from(teamMemberships)
    .where(
      and(
        eq(teamMemberships.userId, session.user.id),
        eq(teamMemberships.status, "active"),
      ),
    )
    .limit(1);

  if (!membership) {
    redirect("/equipo");
  }

  const [team] = await db
    .select()
    .from(teams)
    .where(eq(teams.id, membership.teamId))
    .limit(1);

  if (!team) {
    redirect("/equipo");
  }

  const venueList = await db
    .select()
    .from(venues)
    .where(eq(venues.status, "active"));
  const teamFormatRows = await db
    .select({ format: teamFormats.format })
    .from(teamFormats)
    .where(eq(teamFormats.teamId, team.id));
  const allowedFormats = teamFormatRows.map((row) => row.format);

  return (
    <>
      <SiteHeader />
      <main className="shell narrow">
        <Link className="back-link" href="/partidos">
          Volver a partidos
        </Link>
        <section className="page-head">
          <div>
            <p className="eyebrow">Nuevo partido</p>
            <h1 className="title">Buscá rival.</h1>
            <p className="lead">
              Publicá el partido con cancha, fecha, hora y precio. El rival se
              postula y vos elegís.
            </p>
          </div>
        </section>

      {team.status === "incomplete" ? (
        <p className="notice">
          El equipo está incompleto. Podés publicar el partido, pero no será
          oficial hasta completar el plantel.
        </p>
      ) : null}

      {allowedFormats.length === 0 ? (
        <section className="panel">
          <p className="muted">
            El equipo no tiene formatos habilitados. Editá el equipo para
            elegir al menos uno.
          </p>
          <Link className="button primary" href="/equipo/editar">
            Editar equipo
          </Link>
        </section>
      ) : venueList.length === 0 ? (
        <section className="panel">
          <p className="muted">Todavía no hay canchas cargadas.</p>
          {isVenueAdmin(session.user.email) ? (
            <Link className="button primary" href="/admin/canchas">
              Cargar cancha
            </Link>
          ) : null}
        </section>
      ) : (
        <section className="panel">
          <MatchForm
            action={createMatch}
            defaultFormat={team.format}
            allowedFormats={allowedFormats}
            venues={venueList.map((venue) => ({
              id: venue.id,
              name: venue.name,
              zone: venue.zone,
              formats: venue.formats,
              referencePrice: venue.referencePrice,
            }))}
          />
        </section>
      )}
      </main>
      <SiteFooter />
    </>
  );
}
