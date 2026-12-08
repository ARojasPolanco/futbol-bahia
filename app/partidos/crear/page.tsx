import { and, eq } from "drizzle-orm";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/db";
import { teamMemberships, teams, venues } from "@/db/schema";
import { MatchForm } from "@/components/match-form";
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

  return (
    <main className="shell narrow">
      <Link className="back-link" href="/partidos">
        Volver a partidos
      </Link>
      <p className="eyebrow">Nuevo partido</p>
      <h1 className="title">Buscá rival.</h1>
      <p className="lead">
        Publicá el partido con cancha, fecha, hora y precio. El rival se
        postula y vos elegís.
      </p>

      {team.status === "incomplete" ? (
        <p className="notice">
          El equipo está incompleto. Podés publicar el partido, pero no será
          oficial hasta completar el plantel.
        </p>
      ) : null}

      {venueList.length === 0 ? (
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
  );
}
