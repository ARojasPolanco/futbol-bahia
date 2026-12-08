import { eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { users } from "@/db/schema";
import { normalizeUsername } from "@/lib/username";

type PlayerPageProps = {
  params: Promise<{ username: string }>;
};

export const dynamic = "force-dynamic";

export default async function PlayerPage({ params }: PlayerPageProps) {
  const { username } = await params;
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.username, normalizeUsername(username)))
    .limit(1);

  if (!user) {
    notFound();
  }

  const avatarUrl = user.profilePhotoUrl ?? user.image;

  return (
    <main className="shell narrow">
      <Link className="back-link" href="/buscar">
        Volver a buscar
      </Link>

      <section className="panel profile-panel">
        <div className="profile-head">
          {avatarUrl ? (
            <img className="avatar" src={avatarUrl} alt="" width={72} height={72} />
          ) : (
            <div className="avatar avatar-fallback" aria-hidden="true">
              {user.name?.slice(0, 1).toUpperCase() ?? "J"}
            </div>
          )}
          <div>
            <h1 className="profile-title">{user.name ?? "Jugador"}</h1>
            <p className="muted">
              @{user.username}#{user.hashtag ?? "FUTB"}
            </p>
          </div>
        </div>

        <dl className="details">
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
          {user.bio ? (
            <div>
              <dt>Bio</dt>
              <dd>{user.bio}</dd>
            </div>
          ) : null}
        </dl>
      </section>
    </main>
  );
}
