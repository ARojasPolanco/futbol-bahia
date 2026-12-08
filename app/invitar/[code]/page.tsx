import { and, eq } from "drizzle-orm";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/db";
import { invitations, teamMemberships, teams, users } from "@/db/schema";
import { SignInButtons } from "@/components/sign-in-buttons";
import { signInWithDev, signInWithGoogle } from "@/app/actions";
import { normalizeInviteCode, TEAM_STATUS_LABELS } from "@/lib/team";
import { joinViaInvite } from "@/app/equipo/actions";

type InvitePageProps = {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ error?: string }>;
};

const ERROR_MESSAGES: Record<string, string> = {
  invalid: "La invitación no es válida o ya fue usada.",
  full: "El equipo ya no tiene cupo disponible.",
  suspended:
    "Tenés una suspensión activa y no podés unirte a un equipo.",
};

export const dynamic = "force-dynamic";

export default async function InvitePage({
  params,
  searchParams,
}: InvitePageProps) {
  const { code: rawCode } = await params;
  const { error } = await searchParams;
  const code = normalizeInviteCode(rawCode);
  const session = await auth();

  const [invitation] = await db
    .select({
      invitation: invitations,
      team: teams,
      inviter: users,
    })
    .from(invitations)
    .innerJoin(teams, eq(invitations.teamId, teams.id))
    .innerJoin(users, eq(invitations.inviterId, users.id))
    .where(eq(invitations.code, code))
    .limit(1);

  if (!invitation) {
    return (
      <main className="shell narrow">
        <p className="eyebrow">Invitación</p>
        <h1 className="title">Este link no es válido.</h1>
        <p className="lead">
          Pedile al capitán que genere una invitación nueva.
        </p>
        <Link className="button primary" href="/">
          Volver al inicio
        </Link>
      </main>
    );
  }

  const { invitation: invite, team, inviter } = invitation;
  const isExpired = invite.expiresAt.getTime() < Date.now();
  const isUsable = invite.status === "pending" && !isExpired;

  if (!isUsable) {
    return (
      <main className="shell narrow">
        <p className="eyebrow">Invitación</p>
        <h1 className="title">Esta invitación ya no está disponible.</h1>
        <p className="lead">
          Puede haber vencido o ya haber sido usada. Pedile al capitán una
          nueva.
        </p>
        <Link className="button primary" href="/">
          Volver al inicio
        </Link>
      </main>
    );
  }

  if (session?.user && !session.user.username) {
    redirect(
      `/onboarding/username?next=${encodeURIComponent(`/invitar/${code}`)}`,
    );
  }

  const [membership] = session?.user
    ? await db
        .select()
        .from(teamMemberships)
        .where(
          and(
            eq(teamMemberships.userId, session.user.id),
            eq(teamMemberships.status, "active"),
          ),
        )
        .limit(1)
    : [];

  return (
    <main className="shell narrow">
      <p className="eyebrow">Invitación de equipo</p>
      <h1 className="title">{team.name} te invitó.</h1>
      <p className="lead">
        {team.format} · {team.zone} ·{" "}
        {TEAM_STATUS_LABELS[team.status] ?? team.status}
      </p>

      {error ? (
        <p className="notice">
          {ERROR_MESSAGES[error] ?? "No pudimos procesar la invitación."}
        </p>
      ) : null}

      <section className="panel">
        <p className="muted">
          Te invitó {inviter.name ?? "un capitán"}.
        </p>

        {!session?.user ? (
          <SignInButtons
            googleAction={signInWithGoogle}
            devAction={signInWithDev}
            googleEnabled={Boolean(
              process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET,
            )}
            devEnabled={
              process.env.NODE_ENV !== "production" &&
              process.env.AUTH_DEV_LOGIN === "true"
            }
            next={`/invitar/${code}`}
          />
        ) : membership ? (
          <div className="actions">
            <p className="muted">Ya pertenecés a un equipo.</p>
            <Link className="button primary" href="/equipo">
              Ir a mi equipo
            </Link>
          </div>
        ) : (
          <form action={joinViaInvite}>
            <input type="hidden" name="code" value={code} />
            <button className="button primary" type="submit">
              Unirme a {team.name}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
