import { eq } from "drizzle-orm";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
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
    <>
      <SiteHeader />
      <main className="shell narrow">
        <section className="profile-hero">
          {avatarUrl ? (
            <img className="avatar avatar-profile" src={avatarUrl} alt="" />
          ) : (
            <div
              className="avatar avatar-profile avatar-fallback"
              aria-hidden="true"
            >
              {user.name?.slice(0, 1).toUpperCase() ?? "J"}
            </div>
          )}
          <div className="profile-hero-info">
            <p className="eyebrow">Mi cuenta</p>
            <h1>{user.name ?? "Jugador"}</h1>
            <p className="muted">
              @{user.username}#{user.hashtag ?? "FUTB"}
            </p>
            <div className="profile-actions">
              <span className="role-pill">
                {profileComplete ? "Perfil completo" : "Perfil incompleto"}
              </span>
              <Link className="button tiny" href="/cuenta/perfil">
                {profileComplete ? "Editar perfil" : "Completar perfil"}
              </Link>
              <Link className="button tiny secondary" href="/equipo">
                Mi equipo
              </Link>
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="section-head">
            <div>
              <p className="eyebrow">Datos</p>
              <h2>Perfil deportivo</h2>
            </div>
          </div>

          <dl className="detail-grid">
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
              <dt>Bio</dt>
              <dd>{user.bio ?? "Sin completar"}</dd>
            </div>
          </dl>

          <div className="profile-actions">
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
      <SiteFooter />
    </>
  );
}
