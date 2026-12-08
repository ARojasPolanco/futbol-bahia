import { eq } from "drizzle-orm";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/db";
import { users } from "@/db/schema";
import { signOutAction } from "../actions";

export const dynamic = "force-dynamic";

function formatBirthdate(value: string | null): string {
  if (!value) {
    return "Sin completar";
  }

  const [year, month, day] = value.split("-");
  return `${day}/${month}/${year}`;
}

export default async function CuentaPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/");
  }

  if (!session.user.username) {
    redirect("/onboarding/username");
  }

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1);

  if (!user) {
    redirect("/");
  }

  const profileComplete = Boolean(
    user.birthdate &&
      user.foot &&
      user.positions.length > 0 &&
      user.playFormat &&
      user.level &&
      user.zone &&
      user.availability,
  );
  const avatarUrl = user.profilePhotoUrl ?? user.image;

  return (
    <main className="shell narrow">
      <p className="eyebrow">Tu cuenta</p>
      <h1 className="title">Perfil de jugador.</h1>

      <section className="panel profile-panel">
        <div className="profile-head">
          {avatarUrl ? (
            <img className="avatar avatar-profile" src={avatarUrl} alt="" />
          ) : (
            <div className="avatar avatar-profile avatar-fallback" aria-hidden="true">
              {user.name?.slice(0, 1).toUpperCase() ?? "J"}
            </div>
          )}
          <div>
            <h2>{user.name ?? "Jugador"}</h2>
            <p className="muted">
              @{user.username}#{user.hashtag ?? "FUTB"}
            </p>
          </div>
        </div>

        <dl className="details">
          <div>
            <dt>Email</dt>
            <dd>{user.email}</dd>
          </div>
          <div>
            <dt>Fecha de nacimiento</dt>
            <dd>{formatBirthdate(user.birthdate)}</dd>
          </div>
          <div>
            <dt>Pie hábil</dt>
            <dd>{user.foot ?? "Sin completar"}</dd>
          </div>
          <div>
            <dt>Posiciones</dt>
            <dd>
              {user.positions.length > 0
                ? user.positions.join(", ")
                : "Sin completar"}
            </dd>
          </div>
          <div>
            <dt>Formato y nivel</dt>
            <dd>
              {user.playFormat && user.level
                ? `${user.playFormat} · ${user.level}`
                : "Sin completar"}
            </dd>
          </div>
          <div>
            <dt>Zona</dt>
            <dd>{user.zone ?? "Sin completar"}</dd>
          </div>
          <div>
            <dt>Disponibilidad</dt>
            <dd>{user.availability ?? "Sin completar"}</dd>
          </div>
          <div>
            <dt>Estado del perfil</dt>
            <dd>{profileComplete ? "Completo" : "Incompleto"}</dd>
          </div>
        </dl>

        <div className="actions">
          <Link className="button primary" href="/cuenta/perfil">
            {profileComplete ? "Editar perfil deportivo" : "Completar perfil deportivo"}
          </Link>
          <Link className="button secondary" href="/equipo">
            Mi equipo
          </Link>
          <Link className="button secondary" href="/tabla">
            Tabla
          </Link>
          <Link className="button secondary" href="/partidos">
            Partidos
          </Link>
          <Link className="button secondary" href="/buscar">
            Buscar jugadores
          </Link>
          <Link className="button secondary" href="/invitaciones">
            Invitaciones
          </Link>
          <form action={signOutAction}>
            <button className="button secondary" type="submit">
              Cerrar sesión
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
