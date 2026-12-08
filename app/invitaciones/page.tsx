import { and, eq, gt } from "drizzle-orm";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/db";
import { invitations, teams, users } from "@/db/schema";
import { acceptInvitation, rejectInvitation } from "../equipo/actions";

export const dynamic = "force-dynamic";

type InvitationsPageProps = {
  searchParams: Promise<{ error?: string }>;
};

const ERROR_MESSAGES: Record<string, string> = {
  invalid: "La invitación no es válida o ya fue usada.",
  expired: "La invitación venció.",
  full: "El equipo ya no tiene cupo disponible.",
};

function formatDate(value: Date): string {
  return value.toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export default async function InvitationsPage({
  searchParams,
}: InvitationsPageProps) {
  const session = await auth();

  if (!session?.user) {
    redirect("/");
  }

  if (!session.user.username) {
    redirect("/onboarding/username");
  }

  const { error } = await searchParams;
  const pendingInvitations = await db
    .select({
      invitation: invitations,
      team: teams,
      inviter: users,
    })
    .from(invitations)
    .innerJoin(teams, eq(invitations.teamId, teams.id))
    .innerJoin(users, eq(invitations.inviterId, users.id))
    .where(
      and(
        eq(invitations.recipientUserId, session.user.id),
        eq(invitations.type, "team"),
        eq(invitations.status, "pending"),
        gt(invitations.expiresAt, new Date()),
      ),
    );

  return (
    <main className="shell narrow">
      <header className="topbar">
        <span className="brand">Fútbol Bahía</span>
        <nav className="topbar-nav">
          <Link href="/partidos">Partidos</Link>
          <Link href="/equipo">Mi equipo</Link>
          <Link href="/buscar">Buscar</Link>
          <Link href="/cuenta">Mi cuenta</Link>
        </nav>
      </header>

      <p className="eyebrow">Invitaciones</p>
      <h1 className="title">Invitaciones pendientes.</h1>
      <p className="lead">
        Cuando un capitán te invita, la aceptación te suma al plantel.
      </p>

      {error ? (
        <p className="notice">
          {ERROR_MESSAGES[error] ?? "No pudimos procesar la invitación."}
        </p>
      ) : null}

      {pendingInvitations.length === 0 ? (
        <section className="panel">
          <p className="muted">No tenés invitaciones pendientes.</p>
        </section>
      ) : (
        <section className="invitation-list">
          {pendingInvitations.map(({ invitation, team, inviter }) => (
            <article key={invitation.id} className="panel invitation-card">
              <div>
                <p className="eyebrow">Invitación de equipo</p>
                <h2>{team.name}</h2>
                <p className="muted">
                  {team.format} · {team.zone}
                </p>
                <p className="muted">
                  Te invitó {inviter.name ?? "un capitán"} · vence{" "}
                  {formatDate(invitation.expiresAt)}
                </p>
              </div>

              <div className="actions">
                <form action={acceptInvitation}>
                  <input
                    type="hidden"
                    name="invitationId"
                    value={invitation.id}
                  />
                  <button className="button primary" type="submit">
                    Aceptar
                  </button>
                </form>
                <form action={rejectInvitation}>
                  <input
                    type="hidden"
                    name="invitationId"
                    value={invitation.id}
                  />
                  <button className="button secondary" type="submit">
                    Rechazar
                  </button>
                </form>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
